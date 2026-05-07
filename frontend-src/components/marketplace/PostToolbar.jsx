export default function PostToolbar({ sort = 'fobino_priority', onSortChange }) {
  return (
    <div className="post-toolbar">
      <label>
        مرتب‌سازی
        <select value={sort} onChange={(event) => onSortChange?.(event.target.value)}>
          <option value="fobino_priority">اولویت فوبینو</option>
          <option value="newest">جدیدترین</option>
          <option value="oldest">قدیمی‌ترین</option>
        </select>
      </label>
    </div>
  );
}
