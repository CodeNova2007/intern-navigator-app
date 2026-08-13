// React Query wrappers for the placement management system.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  applyToOpening,
  claimRole,
  createCompany,
  createOpening,
  deleteOpening,
  fetchAllStudents,
  fetchApplications,
  fetchCompanies,
  fetchDepartments,
  fetchMyRoles,
  fetchMyStudentProfile,
  fetchOpenings,
  saveStudentProfile,
  updateApplicationStatus,
  withdrawApplication,
  type AppRole,
  type ApplicationStatus,
  type Company,
  type JobOpening,
  type StudentProfile,
} from "@/lib/placement";

export function useRoles() {
  const qc = useQueryClient();
  const query = useQuery({ queryKey: ["roles"], queryFn: fetchMyRoles });
  const claim = useMutation({
    mutationFn: ({ role, code }: { role: AppRole; code?: string }) => claimRole(role, code),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["roles"] });
      toast.success("Role activated");
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const roles = query.data ?? [];
  return {
    ...query,
    roles,
    claim,
    isStudent: roles.includes("student"),
    isOfficer: roles.includes("officer"),
    isCompany: roles.includes("company"),
  };
}

export const useDepartments = () =>
  useQuery({ queryKey: ["departments"], queryFn: fetchDepartments });

export const useCompaniesQuery = () =>
  useQuery({ queryKey: ["companies"], queryFn: fetchCompanies });

export const useOpeningsQuery = () => useQuery({ queryKey: ["openings"], queryFn: fetchOpenings });

export const useApplicationsQuery = () =>
  useQuery({ queryKey: ["applications"], queryFn: fetchApplications });

export const useStudentsQuery = (enabled: boolean) =>
  useQuery({ queryKey: ["students"], queryFn: fetchAllStudents, enabled });

export function useStudentProfile() {
  const qc = useQueryClient();
  const query = useQuery({ queryKey: ["student-profile"], queryFn: fetchMyStudentProfile });
  const save = useMutation({
    mutationFn: (input: Partial<StudentProfile>) => saveStudentProfile(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["student-profile"] });
      toast.success("Placement profile saved");
    },
    onError: (e: Error) => toast.error(e.message),
  });
  return { ...query, save };
}

export function usePlacementMutations() {
  const qc = useQueryClient();
  const refresh = (keys: string[]) =>
    keys.forEach((k) => qc.invalidateQueries({ queryKey: [k] }));

  const apply = useMutation({
    mutationFn: (openingId: string) => applyToOpening(openingId),
    onSuccess: () => {
      refresh(["applications"]);
      toast.success("Application submitted");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const withdraw = useMutation({
    mutationFn: (id: string) => withdrawApplication(id),
    onSuccess: () => {
      refresh(["applications"]);
      toast.success("Application withdrawn");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const setStatus = useMutation({
    mutationFn: ({
      id,
      ...patch
    }: {
      id: string;
      status?: ApplicationStatus;
      interview_date?: string | null;
    }) => updateApplicationStatus(id, patch),
    onSuccess: () => {
      refresh(["applications"]);
      toast.success("Application updated");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const addCompany = useMutation({
    mutationFn: (input: Partial<Company>) => createCompany(input),
    onSuccess: () => {
      refresh(["companies"]);
      toast.success("Company added");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const addOpening = useMutation({
    mutationFn: (input: Partial<JobOpening>) => createOpening(input),
    onSuccess: () => {
      refresh(["openings"]);
      toast.success("Job opening published");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const removeOpening = useMutation({
    mutationFn: (id: string) => deleteOpening(id),
    onSuccess: () => {
      refresh(["openings", "applications"]);
      toast.success("Opening removed");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return { apply, withdraw, setStatus, addCompany, addOpening, removeOpening };
}
