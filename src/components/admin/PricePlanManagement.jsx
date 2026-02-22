import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import PricePlanForm from './PricePlanForm';

export default function PricePlanManagement() {
  const [showForm, setShowForm] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const queryClient = useQueryClient();

  const { data: plans = [] } = useQuery({
    queryKey: ['admin-price-plans'],
    queryFn: () => base44.entities.PricePlan.list('order'),
  });

  const deleteMutation = useMutation({
    mutationFn: (planId) => base44.entities.PricePlan.delete(planId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-price-plans'] });
    },
  });

  const handleDelete = (planId) => {
    if (confirm('このプランを削除してもよろしいですか？')) {
      deleteMutation.mutate(planId);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-gray-900 font-bold text-2xl">価格プラン管理</h2>
        <Button
          onClick={() => {
            setSelectedPlan(null);
            setShowForm(true);
          }}
          className="bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white gap-2 shadow-lg shadow-pink-200"
        >
          <Plus className="w-5 h-5" />
          新規プラン追加
        </Button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <PricePlanForm
          plan={selectedPlan}
          onClose={() => setShowForm(false)}
          onSuccess={() => {
            setShowForm(false);
            queryClient.invalidateQueries({ queryKey: ['admin-price-plans'] });
          }}
        />
      )}

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((plan, index) => (
          <motion.div
            key={plan.id}
            className="bg-white rounded-xl border border-gray-200 p-6 relative shadow-sm hover:shadow-md transition-shadow"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            {plan.is_popular && (
              <div className="absolute top-4 right-4 bg-gradient-to-r from-amber-400 to-orange-400 text-white px-3 py-1 rounded-full text-xs font-medium shadow-md">
                人気
              </div>
            )}

            <div className="mb-6">
              <h3 className="text-gray-900 font-bold text-xl mb-2">{plan.plan_name}</h3>
              <p className="text-gray-600 text-sm">{plan.duration}分間</p>
            </div>

            <div className="mb-6 space-y-2">
              <p className="text-3xl font-bold text-pink-600">
                ¥{plan.price.toLocaleString()}
              </p>
              {plan.description && (
                <p className="text-gray-600 text-sm">{plan.description}</p>
              )}
            </div>

            <div className="flex gap-2">
              <Button
                onClick={() => {
                  setSelectedPlan(plan);
                  setShowForm(true);
                }}
                variant="ghost"
                size="sm"
                className="flex-1 text-blue-600 hover:bg-blue-50 gap-2"
              >
                <Edit2 className="w-4 h-4" />
                編集
              </Button>
              <Button
                onClick={() => handleDelete(plan.id)}
                variant="ghost"
                size="sm"
                className="flex-1 text-red-600 hover:bg-red-50 gap-2"
              >
                <Trash2 className="w-4 h-4" />
                削除
              </Button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}