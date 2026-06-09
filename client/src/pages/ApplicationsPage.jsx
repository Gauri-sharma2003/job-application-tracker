import { useState, useEffect, useCallback } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { getKanbanData, createApplication, updateApplication, updateApplicationStatus, deleteApplication } from '../api/applicationApi';
import KanbanColumn from '../components/applications/KanbanColumn';
import ApplicationCard from '../components/applications/ApplicationCard';
import ApplicationForm from '../components/applications/ApplicationForm';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import Loader from '../components/ui/Loader';
import toast from 'react-hot-toast';
import { HiPlus } from 'react-icons/hi';

const STATUSES = ['saved', 'applied', 'interview', 'offer', 'rejected'];

const ApplicationsPage = () => {
  const [columns, setColumns] = useState({});
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [activeId, setActiveId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const fetchKanban = useCallback(async () => {
    try {
      const { data } = await getKanbanData();
      setColumns(data.data.columns);
    } catch (err) {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchKanban(); }, [fetchKanban]);

  // Find which column an item is in
  const findColumn = (id) => {
    for (const [status, apps] of Object.entries(columns)) {
      if (apps.some((a) => a._id === id)) return status;
    }
    return null;
  };

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const fromColumn = findColumn(active.id);
    // Determine target column: either the droppable column itself, or the column of the card dropped on
    const toColumn = STATUSES.includes(over.id) ? over.id : findColumn(over.id);

    if (!fromColumn || !toColumn || fromColumn === toColumn) return;

    // Optimistic UI update
    const movedApp = columns[fromColumn].find((a) => a._id === active.id);
    if (!movedApp) return;

    setColumns((prev) => ({
      ...prev,
      [fromColumn]: prev[fromColumn].filter((a) => a._id !== active.id),
      [toColumn]: [...prev[toColumn], { ...movedApp, status: toColumn }],
    }));

    try {
      await updateApplicationStatus(active.id, { status: toColumn });
      toast.success(`Moved to ${toColumn}`);
    } catch {
      toast.error('Failed to update status');
      fetchKanban(); // revert
    }
  };

  const handleCreate = async (data) => {
    setFormLoading(true);
    try {
      await createApplication(data);
      toast.success('Application added!');
      setShowModal(false);
      fetchKanban();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create');
    } finally {
      setFormLoading(false);
    }
  };

  const handleEdit = (app) => {
    setEditingApp(app);
    setShowModal(true);
  };

  const handleUpdate = async (data) => {
    setFormLoading(true);
    try {
      await updateApplication(editingApp._id, data);
      toast.success('Application updated!');
      setShowModal(false);
      setEditingApp(null);
      fetchKanban();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this application?')) return;
    try {
      await deleteApplication(id);
      toast.success('Application deleted');
      fetchKanban();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const activeApp = activeId
    ? Object.values(columns).flat().find((a) => a._id === activeId)
    : null;

  if (loading) return <Loader size="lg" className="mt-20" />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Applications</h1>
          <p className="text-gray-500 text-sm mt-1">Drag cards to update status</p>
        </div>
        <Button onClick={() => { setEditingApp(null); setShowModal(true); }}>
          <HiPlus className="w-4 h-4" /> Add Application
        </Button>
      </div>

      {/* Kanban board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STATUSES.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              applications={columns[status] || []}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>

        <DragOverlay>
          {activeApp ? (
            <ApplicationCard application={activeApp} isDragging onEdit={() => {}} onDelete={() => {}} />
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditingApp(null); }}
        title={editingApp ? 'Edit Application' : 'New Application'}
        size="lg"
      >
        <ApplicationForm
          initialData={editingApp}
          onSubmit={editingApp ? handleUpdate : handleCreate}
          onCancel={() => { setShowModal(false); setEditingApp(null); }}
          loading={formLoading}
        />
      </Modal>
    </div>
  );
};

export default ApplicationsPage;
