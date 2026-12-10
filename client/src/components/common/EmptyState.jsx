import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon,
  title = 'Nothing here yet',
  description,
  action,
}) {
  return (
    <div className="state-block">
      <span className="state-block__icon" aria-hidden="true">
        {icon || <Inbox size={22} />}
      </span>
      <h3 className="state-block__title">{title}</h3>
      {description ? <p className="state-block__description">{description}</p> : null}
      {action ? <div className="state-block__action">{action}</div> : null}
    </div>
  );
}
