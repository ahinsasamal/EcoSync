import { useEffect, useRef, useState } from "react";

export default function PhotoPicker({ file, onChange, label }) {
  const ref = useRef(null);
  const [url, setUrl] = useState(null);

  useEffect(() => {
    if (!file) {
      setUrl(null);
      return undefined;
    }
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  const open = () => ref.current && ref.current.click();

  return (
    <div>
      <label className="label" style={{ marginTop: 0 }}>
        {label}
        <span className="req">Required</span>
      </label>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={e => onChange(e.target.files[0] || null)}
      />
      {file ? (
        <div className="photo-chosen">
          <img src={url} alt="" />
          <div>
            <div className="photo-name">{file.name}</div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={open}>
              Change photo
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="file-drop" onClick={open}>
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
            <circle cx="12" cy="13" r="3.5" />
          </svg>
          <span className="file-drop-title">Add photo</span>
          <span className="file-drop-sub">Take or choose a photo as proof of the work</span>
        </button>
      )}
    </div>
  );
}