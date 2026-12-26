export interface PageHeaderProps {
  title: string;
  description?: string;
  /** Buttons at the header's right edge, such as "Invite user". */
  actions?: React.ReactNode;
}

/** A page's title and one line on what it is for, on the slate ground. */
export default function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold leading-tight tracking-tight text-pagsubay-slate-900">
          {title}
        </h1>
        {description ? (
          <p className="mt-1 text-sm text-pagsubay-slate-600">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </header>
  );
}
