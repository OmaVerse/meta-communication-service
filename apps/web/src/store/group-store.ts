import { create } from "zustand";
import useSWR from "swr";
import { GroupService } from "@/service";
import { Group } from "@/schema/group/index.type";

interface GroupStore {
  groups: Group[];
  setGroups: (groups: Group[]) => void;
}

export const useGroupStore = create<GroupStore>((set) => ({
  groups: [],
  setGroups: (groups: Group[]) => set({ groups }),
}));

export const useGroup = () => {
  const { groups, setGroups } = useGroupStore();
  const { isLoading } = useSWR("groups", () => GroupService.fetchGroups(), {
    onSuccess: (data) => {
      if (data?.data) {
        setGroups(data.data);
      }
    },
  });
  return { groups, setGroups, isLoading };
};
