export default function Panel({ title, description, actions, children, className = '' }) {
  return (
    <section className={`panel ${className}`.trim()}>
      {title || actions ? (
        <div className="panel__header">
          <div>
            <h2 className="panel__title">{title}</h2>
            {description ? <p className="panel__description">{description}</p> : null}
          </div>
          {actions ? <div className="panel__actions">{actions}</div> : null}
        </div>
      ) : null}
      <div className="panel__body">{children}</div>
    </section>
  );
}
