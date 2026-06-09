import Badge from '../ui/Badge';
import { HiOutlineExternalLink, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi';

const ApplicationCard = ({ application, onEdit, onDelete, isDragging }) => {
  const { company, position, location, type, jobUrl, status, createdAt } = application;

  return (
    <div
      className={`bg-white rounded-lg border border-gray-200 p-4 cursor-grab active:cursor-grabbing
        ${isDragging ? 'shadow-lg ring-2 ring-primary-300 opacity-90' : 'hover:shadow-sm'} transition-shadow`}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-gray-900 truncate">{position}</h4>
          <p className="text-sm text-gray-500 truncate">{company}</p>
        </div>
        <Badge status={status} />
      </div>

      {(location || type) && (
        <div className="flex items-center gap-2 mb-3 text-xs text-gray-400">
          {location && <span>{location}</span>}
          {location && type && <span>·</span>}
          {type && <span className="capitalize">{type}</span>}
        </div>
      )}

      <div className="flex items-center justify-between pt-2 border-t border-gray-100">
        <span className="text-xs text-gray-400">
          {new Date(createdAt).toLocaleDateString()}
        </span>
        <div className="flex items-center gap-1">
          {jobUrl && (
            <a
              href={jobUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 text-gray-400 hover:text-primary-600 rounded"
              onClick={(e) => e.stopPropagation()}
            >
              <HiOutlineExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(application); }}
            className="p-1.5 text-gray-400 hover:text-primary-600 rounded"
          >
            <HiOutlinePencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(application._id); }}
            className="p-1.5 text-gray-400 hover:text-red-600 rounded"
          >
            <HiOutlineTrash className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ApplicationCard;
