import { useEffect } from "react";
import { toast } from "sonner";

import { useOccurrencesQuery } from "@/services/apiService";
import { mapApiOmbudsmanToOccurrence } from "@/services/occurrenceMapper";
import { useOccurrenceStore } from "@/stores/occurrenceStore";

export function OccurrencesHydrator() {
  const setOccurrences = useOccurrenceStore((s) => s.setOccurrences);

  const { data, error } = useOccurrencesQuery({ page: 0, size: 200 });

  useEffect(() => {
    if (!data?.content) return;
    setOccurrences(data.content.map(mapApiOmbudsmanToOccurrence));
  }, [data, setOccurrences]);

  useEffect(() => {
    if (!error) return;
    toast.error("Não foi possível carregar as ocorrências da API.");
  }, [error]);

  return null;
}
