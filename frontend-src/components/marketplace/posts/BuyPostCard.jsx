import PosterInfo from './PosterInfo.jsx';

export default function BuyPostCard({ post }) {
  return (
    <article className="market-post-card market-post-card--buy">
      <PosterInfo user={post.user} ranking={post.ranking} />
      <h3>{post.title}</h3>
      <p>{post.description || 'آگهی خرید در فوبینو'}</p>
    </article>
  );
}
