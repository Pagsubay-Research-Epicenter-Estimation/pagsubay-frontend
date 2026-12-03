"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateManagedUser } from "@/lib/services/user-service";

export const useUpdateManagedUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateManagedUser,
    onSuccess: (updatedUser) => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.setQueryData(["managed-user", updatedUser.id], updatedUser);
    },
  });
};
