export default function FormTextarea({ id, label, error, rows = 3, className = '', ...props }) {
  return (
    <div className='space-y-1'>
      {label ? (
        <label htmlFor={id} className='block text-sm font-medium text-[#18181B]'>
          {label}
        </label>
      ) : null}
      <textarea
        id={id}
        rows={rows}
        className={[
          'w-full rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#18181B] shadow-xs outline-none focus:border-[#18181B] focus:ring-1 focus:ring-[#18181B]',
          className,
        ].join(' ')}
        {...props}
      />
      {error ? <p className='text-xs text-red-600'>{error}</p> : null}
    </div>
  );
}
