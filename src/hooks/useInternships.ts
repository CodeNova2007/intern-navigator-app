// React Query wrapper around the internship table.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createInternship,
  deleteInternship,
  fetchInternships,
  updateInternship,
  type InternshipInput,
} from "@/lib/internships";

export function useInternships() {
  const qc = useQueryClient();

  const query = useQuery({ queryKey: ["internships"], queryFn: fetchInternships });

  const invalidate = () => qc.invalidateQueries({ queryKey: ["internships"] });

  const create = useMutation({
    mutationFn: (input: InternshipInput) => createInternship(input),
    onSuccess: () => {
      invalidate();
      toast.success("Application added");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: InternshipInput }) =>
      updateInternship(id, input),
    onSuccess: () => {
      invalidate();
      toast.success("Application updated");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteInternship(id),
    onSuccess: () => {
      invalidate();
      toast.success("Application deleted");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return { ...query, create, update, remove };
}
