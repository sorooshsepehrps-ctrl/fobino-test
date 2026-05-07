import PosterInfo from './PosterInfo.jsx';

export default function SellPostCard({ post }) {
  return (
    <article className="market-post-card market-post-card--sell">
      <PosterInfo user={post.user} ranking={post.ranking} />
      <h3>{post.title}</h3>
      <p>{post.description || 'آگهی فروش در فوبینو'}</p>
    </article>
  );
}
