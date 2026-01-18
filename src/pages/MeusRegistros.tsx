import {
  Accessibility,
  AlertTriangle, ArrowRight, CalendarClock, CheckCircle, ChevronRight, Clock,
  Construction, FileText, Filter,
  HeartHandshake,
  Lightbulb, MapPin, Send,
  Sparkles,
  Trash,
  TreeDeciduous, Wrench
} from "lucide-react";
import {useMemo, useState} from "react";
import {useOccurrenceStore} from "@/stores/occurrenceStore.ts";
import {occurrenceCategories, occurrenceStatuses} from "@/config/app.config.ts";
import {Occurrence} from "@/types/occurrence.ts";
import {Header} from "@/components/layout/Header.tsx";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select.tsx";
import {Button} from "@/components/ui/button.tsx";
import {cn} from "@/lib/utils.ts";
import {Badge} from "@/components/ui/badge.tsx";

const categoryIcons: Record<string, React.ElementType> = {
  URBAN_MAINTENANCE: Sparkles,
  LIGHTING: Lightbulb,
  WASTE_DISPOSAL: Trash,
  URBAN_FURNITURE: Construction,
  INCIDENT: AlertTriangle,
  ACCESSIBILITY: Accessibility,
  VULNERABILITY: HeartHandshake,
  ENVIRONMENTAL: TreeDeciduous,
};

const statusIcons: Record<string, React.ElementType> = {
  RECEIVED: Send,
  TRIAGE: Clock,
  FORWARDED: ArrowRight,
  IN_EXECUTION: Wrench,
  COMPLETED: CheckCircle,
  SCHEDULED: CalendarClock,
};

type StoredUser = {
  id: string;
  fullName?: string;
  name?: string;
  email?: string;
};

function getStoredUser(): StoredUser | null {
  try {
    const raw = localStorage.getItem("user");
    if (!raw) return null;
    return JSON.parse(raw) as StoredUser;
  } catch {
    return null;
  }
}

const MeusRegistros = () => {
  const storedUser = getStoredUser();
  const userId = storedUser?.id ?? null;

  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const occurrences = useOccurrenceStore((state) => state.occurrences);
  const registros = useMemo(
      () => occurrences.filter((occ) => occ.reporterIdentityId === userId),
      [occurrences]
  );

  const filteredRegistros = registros.filter((reg) => {
    if (categoryFilter !== "all" && reg.category !== categoryFilter) return false;
    if (statusFilter !== "all" && reg.currentStatus !== statusFilter) return false;
    return true;
  });

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const formatDateTime = (date: Date) => {
    return new Date(date).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusInfo = (statusId: string) => {
    return occurrenceStatuses.find((s) => s.id === statusId);
  };

  const getCategoryInfo = (categoryId: string) => {
    return occurrenceCategories.find((c) => c.id === categoryId);
  };

  const formatLocation = (reg: Occurrence) => {
    const addr = reg.coordinates.approxAddress?.trim();
    if (addr) return addr;
    return `Lat ${reg.coordinates.latitude.toFixed(5)}, Lng ${reg.coordinates.longitude.toFixed(5)}`;
  };

  return (
      <div className="min-h-screen bg-background">
        <Header />

        <main className="pt-[100px] pb-8 px-4">
          <div className="max-w-4xl mx-auto">
            {/* Page header */}
            <div className="mb-6">
              <h1 className="font-heading text-2xl font-bold text-foreground mb-2">Meus registros</h1>
              <p className="text-muted-foreground">Acompanhe o status das ocorrências que você registrou.</p>
            </div>

            {/* Trust indicator */}
            <div className="mb-6 p-4 rounded-xl bg-accent/5 border border-accent/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{registros.length} contribuições verificadas</p>
                  <p className="text-xs text-muted-foreground">
                    Suas contribuições ajudam a melhorar a cidade para todos.
                  </p>
                </div>
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3 mb-6">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Filtrar:</span>
              </div>

              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Categoria" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as categorias</SelectItem>
                  {occurrenceCategories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.label}
                      </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os status</SelectItem>
                  {occurrenceStatuses.map((status) => (
                      <SelectItem key={status.id} value={status.id}>
                        {status.label}
                      </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Records list */}
            {filteredRegistros.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
                    <FileText className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-medium text-foreground mb-2">Nenhum registro encontrado</h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    Nenhum registro corresponde aos filtros selecionados.
                  </p>
                  <Button asChild variant="outline">
                    <a href="/">Ir para o mapa</a>
                  </Button>
                </div>
            ) : (
                <div className="space-y-4">
                  {filteredRegistros.map((registro) => {
                    const category = getCategoryInfo(registro.category);
                    const status = getStatusInfo(registro.currentStatus);
                    const IconComponent = categoryIcons[registro.category] || FileText;
                    const StatusIcon = statusIcons[registro.currentStatus] || Clock;
                    const isExpanded = expandedId === registro.id;
                    const lastUpdate = registro.statusHistory[registro.statusHistory.length - 1];

                    return (
                        <div
                            key={registro.id}
                            className={cn(
                                "rounded-xl bg-card border border-border transition-all duration-200",
                                isExpanded ? "shadow-lg" : "hover:shadow-civic",
                            )}
                        >
                          {/* Card Header - Clickable */}
                          <button
                              onClick={() => setExpandedId(isExpanded ? null : registro.id)}
                              className="w-full p-4 text-left"
                          >
                            <div className="flex items-start gap-4">
                              {/* Category icon */}
                              <div
                                  className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                                  style={{ backgroundColor: `${category?.color}15` }}
                              >
                                <IconComponent className="h-6 w-6" style={{ color: category?.color }} />
                              </div>

                              {/* Content */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-3 mb-2">
                                  <div>
                                    <h3 className="font-medium text-foreground text-sm">{category?.label}</h3>
                                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                                      <MapPin className="h-3 w-3" />
                                      <span>{formatLocation(registro)}</span>
                                    </div>
                                  </div>
                                  <Badge
                                      variant="secondary"
                                      className="flex items-center gap-1.5 px-2.5 py-1"
                                      style={{
                                        backgroundColor: `${status?.color}15`,
                                        color: status?.color,
                                        borderColor: `${status?.color}30`,
                                      }}
                                  >
                                    <StatusIcon className="h-3 w-3" />
                                    {status?.label}
                                  </Badge>
                                </div>

                                <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{registro.description}</p>

                                <div className="flex items-center justify-between">
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              Registrado em {formatDate(registro.createdAt)}
                            </span>
                                  <ChevronRight
                                      className={cn(
                                          "h-4 w-4 text-muted-foreground transition-transform",
                                          isExpanded && "rotate-90",
                                      )}
                                  />
                                </div>
                              </div>
                            </div>
                          </button>

                          {/* Expanded Content */}
                          {isExpanded && (
                              <div className="px-4 pb-4 border-t border-border">
                                <div className="pt-4">
                                  {/* Status Explanation */}
                                  <div className="p-3 rounded-lg mb-4" style={{ backgroundColor: `${status?.color}08` }}>
                                    <p className="text-sm text-muted-foreground">
                                      <strong className="text-foreground">O que significa:</strong> {status?.description}
                                    </p>
                                  </div>

                                  {/* Timeline */}
                                  <div className="space-y-0">
                                    <h4 className="text-sm font-medium text-foreground mb-3">Histórico de atualizações</h4>
                                    <div className="relative pl-4 border-l-2 border-border space-y-4">
                                      {registro.statusHistory.map((entry, index) => {
                                        const entryStatus = getStatusInfo(entry.status);
                                        const EntryIcon = statusIcons[entry.status] || Clock;
                                        const isLatest = index === registro.statusHistory.length - 1;

                                        return (
                                            <div key={index} className="relative">
                                              {/* Timeline dot */}
                                              <div
                                                  className={cn(
                                                      "absolute -left-[21px] w-4 h-4 rounded-full flex items-center justify-center",
                                                      isLatest ? "ring-2 ring-offset-2 ring-offset-background" : "",
                                                  )}
                                                  style={
                                                    {
                                                      backgroundColor: entryStatus?.color,
                                                      "--tw-ring-color": entryStatus?.color,
                                                    } as React.CSSProperties
                                                  }
                                              >
                                                <EntryIcon className="h-2 w-2 text-white" />
                                              </div>

                                              {/* Content */}
                                              <div className="ml-3">
                                                <div className="flex items-center gap-2 mb-1">
                                        <span className="text-sm font-medium" style={{ color: entryStatus?.color }}>
                                          {entryStatus?.label}
                                        </span>
                                                  <span className="text-xs text-muted-foreground">
                                          {formatDateTime(entry.changedAt)}
                                        </span>
                                                </div>
                                                <p className="text-sm text-muted-foreground">{entry.note}</p>
                                              </div>
                                            </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                </div>
                              </div>
                          )}
                        </div>
                    );
                  })}
                </div>
            )}

            {/* Footer disclaimer */}
            <div className="mt-8 p-4 rounded-lg bg-muted/50 text-center">
              <p className="text-xs text-muted-foreground">
                Os prazos de atendimento variam conforme a natureza e complexidade de cada solicitação. A plataforma não
                substitui os canais oficiais de emergência.
              </p>
            </div>
          </div>
        </main>
      </div>
  );
};

export default MeusRegistros;
