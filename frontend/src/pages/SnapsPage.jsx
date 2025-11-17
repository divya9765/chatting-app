import { useEffect, useRef, useState } from "react";
import { useSnapsStore } from "../store/useSnapsStore";
import { Image, Upload } from "lucide-react";
import toast from "react-hot-toast";

export default function SnapsPage() {
  const { snaps, fetchSnaps, uploadSnap, uploading } = useSnapsStore();
  const [preview, setPreview] = useState(null);
  const [caption, setCaption] = useState("");
  const fileRef = useRef(null);

  useEffect(() => {
    fetchSnaps();
  }, [fetchSnaps]);

  const onFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    const maxBytes = 8 * 1024 * 1024; // 8MB
    if (f.size > maxBytes) {
      toast.error("Image too large (max 8MB)");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(f);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!preview) return;
    await uploadSnap({ image: preview, caption });
    setPreview(null);
    setCaption("");
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] pt-20 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold">Snaps</h1>

        <form onSubmit={submit} className="bg-base-200 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="file-input file-input-bordered file-input-sm"
              onChange={onFileChange}
            />
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => fileRef.current?.click()}><Image size={18} />Choose / Camera</button>
          </div>
          {preview && (
            <img src={preview} alt="preview" className="max-h-60 rounded-lg border" />
          )}
          <input className="input input-bordered w-full" placeholder="Caption (optional)" value={caption} onChange={(e)=>setCaption(e.target.value)} />
          <button className="btn btn-primary" disabled={!preview || uploading}>
            <Upload size={18} /> Upload
          </button>
        </form>

        <div className="grid gap-4">
          {snaps.map((s) => (
            <div key={s._id} className="bg-base-200 rounded-xl p-3 flex items-start gap-3">
              <img src={s.mediaUrl} alt="snap" className="w-24 h-24 object-cover rounded" />
              <div className="flex-1">
                <div className="font-medium">{s.owner?.fullName || "User"}</div>
                {s.caption && <div className="text-sm opacity-80">{s.caption}</div>}
                <div className="text-xs opacity-60 mt-1">Expires at {new Date(s.expiresAt).toLocaleString()}</div>
              </div>
            </div>
          ))}
          {snaps.length === 0 && (
            <div className="text-center opacity-70">No snaps yet. Upload one!</div>
          )}
        </div>
      </div>
    </div>
  );
}
