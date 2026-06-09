import { useForm } from 'react-hook-form';
import Button from '../ui/Button';
import Input from '../ui/Input';

const statusOptions = [
  { value: 'saved', label: 'Saved' },
  { value: 'applied', label: 'Applied' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer' },
  { value: 'rejected', label: 'Rejected' },
];

const typeOptions = [
  { value: '', label: 'Select type' },
  { value: 'remote', label: 'Remote' },
  { value: 'onsite', label: 'On-site' },
  { value: 'hybrid', label: 'Hybrid' },
];

const ApplicationForm = ({ initialData, onSubmit, onCancel, loading }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: initialData || {
      company: '',
      position: '',
      status: 'saved',
      jobUrl: '',
      location: '',
      type: '',
      notes: '',
      jobDescription: '',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Company *"
          placeholder="Google"
          error={errors.company?.message}
          {...register('company', { required: 'Company is required' })}
        />
        <Input
          label="Position *"
          placeholder="Frontend Developer"
          error={errors.position?.message}
          {...register('position', { required: 'Position is required' })}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
          <select className="input-field" {...register('status')}>
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Work Type</label>
          <select className="input-field" {...register('type')}>
            {typeOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Job URL"
          placeholder="https://..."
          {...register('jobUrl')}
        />
        <Input
          label="Location"
          placeholder="San Francisco, CA"
          {...register('location')}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Job Description</label>
        <textarea
          className="input-field min-h-[100px]"
          placeholder="Paste the job description here for ATS scoring..."
          {...register('jobDescription')}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Notes</label>
        <textarea
          className="input-field min-h-[80px]"
          placeholder="Referral contact, notes, etc."
          {...register('notes')}
        />
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={loading}>
          {initialData ? 'Update' : 'Add Application'}
        </Button>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
};

export default ApplicationForm;
