import { client } from "@/lib/api-client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const useMatches = () => {
  return useQuery({
    queryKey: ["allMatches"],
    queryFn: async () => {
      const res = await client.api.matches["allmatches"].$get();
      if (!res.ok) {
        throw new Error("Failed to fetch matches");
      }
      return res.json();
    },
  });
};

export const useAiPartners = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (communityId: string) => {
      const res = await client.api.matches[":communityId"].aimatch.$post({
        param: { communityId },
      });
      if (!res.ok) {
        throw new Error("Failed to find AI partners");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allMatches"] });
    },
  });
};
