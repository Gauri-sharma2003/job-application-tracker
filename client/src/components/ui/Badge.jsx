const colorMap = {
  blue: 'bg-blue-100 text-blue-800',
  green: 'bg-green-100 text-green-800',
  yellow: 'bg-yellow-100 text-yellow-800',
  red: 'bg-red-100 text-red-800',
  purple: 'bg-purple-100 text-purple-800',
  gray: 'bg-gray-100 text-gray-800',
  indigo: 'bg-indigo-100 text-indigo-800',
};

const statusColorMap = {
  saved: 'gray',
  applied: 'blue',
  interview: 'yellow',
  offer: 'green',
  rejected: 'red',
};

const Badge = ({ children, color = 'gray', status, className = '' }) => {
  const resolvedColor = status ? statusColorMap[status] || 'gray' : color;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorMap[resolvedColor]} ${className}`}
    >
      {children || status}
    </span>
  );
};

export default Badge;
