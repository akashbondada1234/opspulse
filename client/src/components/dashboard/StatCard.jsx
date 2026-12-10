export default function StatCard({ label, value, helper, icon: Icon, tone = 'neutral' }) {
  return (
    <article className={`stat-card stat-card--${tone}`}>
      <div className="stat-card__top">
        <p className="stat-card__label">{label}</p>
        {Icon ? (
          <span className="stat-card__icon" aria-hidden="true">
            <Icon size={18} />
          </span>
        ) : null}
      </div>
      <p className="stat-card__value">{value}</p>
      {helper ? <p className="stat-card__helper">{helper}</p> : null}
    </article>
  );
}
