import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, X, ArrowLeft } from 'lucide-react';
import type { Doctor } from '../../types';
import { doctorApi, specialtyApi } from '../../api/client';
import { BottomNav } from '../../components/patient/BottomNav';
import { DoctorCard } from '../../components/patient/DoctorCard';
import { DoctorCardSkeleton } from '../../components/ui/LoadingSkeleton';
import { EmptyState } from '../../components/ui/EmptyState';

export const Doctors = () => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [specialties, setSpecialties] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [showFilter, setShowFilter] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedSpecialty, setSelectedSpecialty] = useState(searchParams.get('specialty') || '');
  const [minFee, setMinFee] = useState('');
  const [maxFee, setMaxFee] = useState('');
  const [minRating, setMinRating] = useState('');

  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const fetchDoctors = useCallback(async (reset = false) => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page: reset ? 1 : page, limit: 10 };
      if (search) params.search = search;
      if (selectedSpecialty) params.specialty = selectedSpecialty;
      if (minFee) params.minFee = minFee;
      if (maxFee) params.maxFee = maxFee;
      if (minRating) params.minRating = minRating;

      const res = await doctorApi.getAll(params);
      const data = res.data;

      if (reset) {
        setDoctors(data.doctors);
        setPage(2);
      } else {
        setDoctors(prev => [...prev, ...data.doctors]);
        setPage(p => p + 1);
      }
      setHasMore(data.pagination.page < data.pagination.pages);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, [search, selectedSpecialty, minFee, maxFee, minRating, page]);

  useEffect(() => {
    specialtyApi.getAll().then(r => setSpecialties(r.data));
  }, []);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setPage(1);
      fetchDoctors(true);
    }, 400);
    return () => clearTimeout(debounceRef.current);
  }, [search, selectedSpecialty, minFee, maxFee, minRating]); // eslint-disable-line

  const handleSearchChange = (val: string) => {
    setSearch(val);
    setSearchParams(val ? { search: val } : {});
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-24">
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-4 pt-12 pb-4 sticky top-0 z-30">
        <div className="flex items-center gap-3 mb-3">
          <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
            <ArrowLeft size={18} className="text-gray-700 dark:text-gray-300" />
          </button>
          <h1 className="font-bold text-lg text-gray-900 dark:text-white flex-1">Find a Doctor</h1>
          <button
            onClick={() => setShowFilter(true)}
            className="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center"
          >
            <Filter size={18} className="text-primary-500" />
          </button>
        </div>

        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search by name or specialty..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          {search && (
            <button onClick={() => handleSearchChange('')} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X size={15} className="text-gray-400" />
            </button>
          )}
        </div>

        {/* Specialty chips */}
        <div className="flex gap-2 mt-3 overflow-x-auto pb-1 scrollbar-hide">
          <button
            onClick={() => setSelectedSpecialty('')}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${!selectedSpecialty ? 'bg-primary-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}
          >
            All
          </button>
          {specialties.map(s => (
            <button
              key={s.id}
              onClick={() => setSelectedSpecialty(s.name === selectedSpecialty ? '' : s.name)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${selectedSpecialty === s.name ? 'bg-primary-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="px-4 py-4 space-y-3">
        {loading && doctors.length === 0
          ? Array(4).fill(null).map((_, i) => <DoctorCardSkeleton key={i} />)
          : doctors.length === 0
            ? <EmptyState icon="🔍" title="No doctors found" description="Try different filters or search terms" />
            : doctors.map(doc => <DoctorCard key={doc.id} doctor={doc} />)
        }

        {hasMore && !loading && (
          <button
            onClick={() => fetchDoctors(false)}
            className="w-full py-3 text-primary-500 font-medium text-sm"
          >
            Load more
          </button>
        )}
        {loading && doctors.length > 0 && <DoctorCardSkeleton />}
      </div>

      {/* Filter Modal */}
      <AnimatePresence>
        {showFilter && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-end"
            onClick={(e) => e.target === e.currentTarget && setShowFilter(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="bg-white dark:bg-gray-900 rounded-t-3xl w-full p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-lg text-gray-900 dark:text-white">Filters</h3>
                <button onClick={() => setShowFilter(false)}>
                  <X size={20} className="text-gray-500" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">Fee Range</label>
                  <div className="flex gap-3">
                    <input value={minFee} onChange={e => setMinFee(e.target.value)} placeholder="Min $" className="input-field flex-1" type="number" />
                    <input value={maxFee} onChange={e => setMaxFee(e.target.value)} placeholder="Max $" className="input-field flex-1" type="number" />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">Minimum Rating</label>
                  <select value={minRating} onChange={e => setMinRating(e.target.value)} className="input-field">
                    <option value="">Any rating</option>
                    {[3, 3.5, 4, 4.5].map(r => <option key={r} value={r}>{r}+ stars</option>)}
                  </select>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => { setMinFee(''); setMaxFee(''); setMinRating(''); }}
                  className="flex-1 py-3 border border-gray-200 dark:border-gray-600 rounded-xl font-medium text-gray-700 dark:text-gray-300"
                >
                  Reset
                </button>
                <button onClick={() => setShowFilter(false)} className="flex-1 btn-primary py-3">
                  Apply
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <BottomNav />
    </div>
  );
};
