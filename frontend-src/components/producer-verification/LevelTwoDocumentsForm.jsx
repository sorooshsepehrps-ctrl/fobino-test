import { useState } from 'react';
import FilePreviewGrid from './FilePreviewGrid.jsx';

export default function LevelTwoDocumentsForm({ verification, onUploadDocuments, onSubmit, disabled }) {
  const [documentType, setDocumentType] = useState('production_license');
  const [files, setFiles] = useState([]);
  return (
    <div className="verification-form-grid">
      <div className="producer-notice wide"><strong>حریم خصوصی مدارک</strong><p>مدارک فقط برای تیم بررسی فوبینو نمایش داده می‌شود و عمومی نیست.</p></div>
      <label>نوع مدرک
        <select value={documentType} onChange={(event) => setDocumentType(event.target.value)}>
          <option value="production_license">جواز کسب / مجوز تولید</option>
          <option value="national_id">شناسه ملی یا کد اقتصادی</option>
          <option value="catalog">کاتالوگ یا معرفی‌نامه</option>
          <option value="certificate">گواهی‌ها و استانداردها</option>
        </select>
      </label>
      <label className="wide">آپلود مدارک<input type="file" multiple onChange={(event) => setFiles(event.target.files)} /></label>
      <FilePreviewGrid files={verification?.levels?.level2?.documents || []} emptyText="حداقل یک مدرک تولیدی آپلود کنید." />
      <div className="verification-actions wide">
        <button type="button" className="btn btn--muted" onClick={() => onUploadDocuments(files, documentType)} disabled={disabled || !files.length}>آپلود مدارک</button>
        <button type="button" className="btn btn--danger" onClick={onSubmit} disabled={disabled}>ارسال سطح ۲ برای بررسی</button>
      </div>
    </div>
  );
}
