import { create } from "zustand";
import { api } from "../utils/api";
import toast from "react-hot-toast";

export const useSnapsStore = create((set, get) => ({
  snaps: [],
  isLoading: false,
  uploading: false,

  fetchSnaps: async () => {
    set({ isLoading: true });
    try {
      const { data } = await api.get("/snaps");
      set({ snaps: data });
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed to load snaps");
    } finally {
      set({ isLoading: false });
    }
  },

  uploadSnap: async ({ image, caption }) => {
    set({ uploading: true });
    try {
      const { data } = await api.post("/snaps", { image, caption });
      set({ snaps: [data, ...get().snaps] });
      toast.success("Snap uploaded");
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed to upload snap");
    } finally {
      set({ uploading: false });
    }
  },

  viewSnap: async (id) => {
    try {
      await api.post(`/snaps/${id}/view`);
    } catch (_) {}
  },
}));
