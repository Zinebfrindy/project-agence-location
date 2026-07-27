const Spinner = ({ size = 'md' }) => {
  const cls = size === 'sm' ? 'spinner-glow spinner-sm' : size === 'lg' ? 'spinner-glow spinner-lg' : 'spinner-glow';
  return (
    <div className="flex justify-center items-center py-10">
      <div className={cls} />
    </div>
  );
};
export default Spinner;
