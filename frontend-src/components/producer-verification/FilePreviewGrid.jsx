export default function FilePreviewGrid({ files = [], emptyText = 'هنوز فایلی آپلود نشده است.' }) {
  if (!files.length) return <p className="file-preview-empty">{emptyText}</p>;
  return (
    <div className="file-preview-grid">
      {files.map((file, index) => (
        <a href={file.url} target="_blank" rel="noreferrer" className="file-preview" key={file.publicId || file.url || index}>
          {file.url?.match(/\.(jpg|jpeg|png|webp)$/i) ? <img src={file.url} alt={file.caption || file.title || 'فایل احراز'} /> : <span>فایل</span>}
          <small>{file.caption || file.title || `فایل ${index + 1}`}</small>
        </a>
      ))}
    </div>
  );
}
