import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Camera, Upload, Trash2, Search, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { Database } from '../lib/database.types';
import ErrorMessage from './ErrorMessage';

type Photo = Database['public']['Tables']['photos']['Row'];

interface PhotoGalleryViewProps {
  projectId: string;
}

export default function PhotoGalleryView({ projectId }: PhotoGalleryViewProps) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterRoom, setFilterRoom] = useState<string>('all');
  const [uploading, setUploading] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    title: '',
    description: '',
    category: 'during',
    room: '',
  });

  useEffect(() => {
    loadPhotos();
  }, [projectId]);

  const loadPhotos = async () => {
    try {
      setError(null);
      const { data, error: fetchError } = await supabase
        .from('photos')
        .select('*')
        .eq('project_id', projectId)
        .order('taken_at', { ascending: false });

      if (fetchError) throw fetchError;
      setPhotos(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load photos');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const filePath = `${projectId}/${Date.now()}_${file.name}`;

      const { error: uploadError } = await supabase.storage
        .from('project-photos')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { error: insertError } = await supabase
        .from('photos')
        .insert({
          project_id: projectId,
          title: uploadForm.title || file.name,
          description: uploadForm.description,
          file_path: filePath,
          category: uploadForm.category,
          room: uploadForm.room,
        });

      if (insertError) throw insertError;

      await loadPhotos();
      setShowUploadModal(false);
      setUploadForm({ title: '', description: '', category: 'during', room: '' });
      event.target.value = '';
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload photo');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (photo: Photo) => {
    if (!confirm(`Delete "${photo.title}"?`)) return;

    try {
      await supabase.storage
        .from('project-photos')
        .remove([photo.file_path]);

      const { error: deleteError } = await supabase
        .from('photos')
        .delete()
        .eq('id', photo.id);

      if (deleteError) throw deleteError;

      await loadPhotos();
      if (selectedPhoto?.id === photo.id) setSelectedPhoto(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete photo');
    }
  };

  const getPhotoUrl = (filePath: string): string => {
    const { data } = supabase.storage
      .from('project-photos')
      .getPublicUrl(filePath);
    return data.publicUrl;
  };

  const filteredPhotos = photos.filter(photo => {
    const matchesSearch =
      photo.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      photo.room.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || photo.category === filterCategory;
    const matchesRoom = filterRoom === 'all' || photo.room === filterRoom;
    return matchesSearch && matchesCategory && matchesRoom;
  });

  const uniqueRooms = Array.from(new Set(photos.map(p => p.room).filter(r => r)));

  const getCategoryColor = (category: string): string => {
    const colors: Record<string, string> = {
      before: 'bg-red-100 text-red-700',
      during: 'bg-yellow-100 text-yellow-700',
      after: 'bg-green-100 text-green-700',
    };
    return colors[category] || 'bg-gray-100 text-gray-700';
  };

  const navigatePhoto = (direction: 'prev' | 'next') => {
    if (!selectedPhoto) return;
    const currentIndex = filteredPhotos.findIndex(p => p.id === selectedPhoto.id);
    if (currentIndex === -1) return;

    let newIndex = direction === 'prev' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0) newIndex = filteredPhotos.length - 1;
    if (newIndex >= filteredPhotos.length) newIndex = 0;

    setSelectedPhoto(filteredPhotos[newIndex]);
  };

  const beforePhotos = photos.filter(p => p.category === 'before');
  const afterPhotos = photos.filter(p => p.category === 'after');

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Photo Gallery</h2>
        <button
          onClick={() => setShowUploadModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Upload className="w-5 h-5" />
          Upload Photo
        </button>
      </div>

      {error && <ErrorMessage message={error} onClose={() => setError(null)} />}

      {beforePhotos.length > 0 && afterPhotos.length > 0 && (
        <div className="bg-gradient-to-r from-red-50 to-green-50 p-6 rounded-lg border border-gray-200">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Before & After Comparison</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <div className="text-sm font-semibold text-red-700 mb-2">BEFORE</div>
              <img
                src={getPhotoUrl(beforePhotos[0].file_path)}
                alt={beforePhotos[0].title}
                className="w-full h-64 object-cover rounded-lg shadow-md"
              />
              <p className="mt-2 text-sm text-gray-600">{beforePhotos[0].title}</p>
            </div>
            <div>
              <div className="text-sm font-semibold text-green-700 mb-2">AFTER</div>
              <img
                src={getPhotoUrl(afterPhotos[0].file_path)}
                alt={afterPhotos[0].title}
                className="w-full h-64 object-cover rounded-lg shadow-md"
              />
              <p className="mt-2 text-sm text-gray-600">{afterPhotos[0].title}</p>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-4 flex-wrap">
        <div className="flex-1 min-w-64 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search photos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
        >
          <option value="all">All Stages</option>
          <option value="before">Before</option>
          <option value="during">During</option>
          <option value="after">After</option>
        </select>
        <select
          value={filterRoom}
          onChange={(e) => setFilterRoom(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
        >
          <option value="all">All Rooms</option>
          {uniqueRooms.map(room => (
            <option key={room} value={room}>{room}</option>
          ))}
        </select>
      </div>

      {filteredPhotos.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <Camera className="mx-auto h-12 w-12 text-gray-400 mb-3" />
          <p className="text-gray-600">No photos found</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredPhotos.map((photo) => (
            <div
              key={photo.id}
              className="group relative aspect-square bg-gray-100 rounded-lg overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => setSelectedPhoto(photo)}
            >
              <img
                src={getPhotoUrl(photo.file_path)}
                alt={photo.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
                  <h4 className="font-semibold truncate">{photo.title}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${getCategoryColor(photo.category)}`}>
                      {photo.category}
                    </span>
                    {photo.room && <span className="text-xs">{photo.room}</span>}
                  </div>
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(photo);
                }}
                className="absolute top-2 right-2 p-1.5 bg-red-600 text-white rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-700 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {selectedPhoto && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4" onClick={() => setSelectedPhoto(null)}>
          <button
            onClick={(e) => { e.stopPropagation(); setSelectedPhoto(null); }}
            className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>

          <button
            onClick={(e) => { e.stopPropagation(); navigatePhoto('prev'); }}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-colors"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>

          <button
            onClick={(e) => { e.stopPropagation(); navigatePhoto('next'); }}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-colors"
          >
            <ChevronRight className="w-8 h-8" />
          </button>

          <div className="max-w-5xl w-full" onClick={(e) => e.stopPropagation()}>
            <img
              src={getPhotoUrl(selectedPhoto.file_path)}
              alt={selectedPhoto.title}
              className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
            />
            <div className="mt-4 bg-white/10 backdrop-blur-sm rounded-lg p-4 text-white">
              <h3 className="text-xl font-bold">{selectedPhoto.title}</h3>
              {selectedPhoto.description && (
                <p className="mt-2 text-gray-200">{selectedPhoto.description}</p>
              )}
              <div className="flex items-center gap-3 mt-3 text-sm">
                <span className={`px-2 py-1 rounded font-medium ${getCategoryColor(selectedPhoto.category)}`}>
                  {selectedPhoto.category}
                </span>
                {selectedPhoto.room && (
                  <span className="px-2 py-1 bg-white/20 rounded">{selectedPhoto.room}</span>
                )}
                <span className="text-gray-300">{new Date(selectedPhoto.taken_at).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Upload Photo</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  value={uploadForm.title}
                  onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Photo title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={uploadForm.description}
                  onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="Optional description"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Stage</label>
                <select
                  value={uploadForm.category}
                  onChange={(e) => setUploadForm({ ...uploadForm, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="before">Before</option>
                  <option value="during">During</option>
                  <option value="after">After</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Room</label>
                <input
                  type="text"
                  value={uploadForm.room}
                  onChange={(e) => setUploadForm({ ...uploadForm, room: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Kitchen, Bathroom, Exterior"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Select Photo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  disabled={uploading}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowUploadModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                disabled={uploading}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
