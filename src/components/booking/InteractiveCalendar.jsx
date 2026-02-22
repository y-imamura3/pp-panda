import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Check, X, Clock } from 'lucide-react';

export default function InteractiveCalendar({ castId, onDateTimeSelect, selectedDate, selectedTime }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Fetch all bookings for this cast
  const { data: bookings = [] } = useQuery({
    queryKey: ['bookings', castId],
    queryFn: async () => {
      if (!castId) return [];
      const allBookings = await base44.entities.Booking.filter({
        cast_id: castId,
        status: ['confirmed', 'pending']
      });
      return allBookings;
    },
    enabled: !!castId,
  });

  // Generate time slots
  const timeSlots = useMemo(() => {
    const slots = [];
    for (let hour = 10; hour <= 23; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
        slots.push(time);
      }
    }
    return slots;
  }, []);

  // Check if a time slot is booked
  const isTimeSlotBooked = (date, time) => {
    return bookings.some(booking => 
      booking.booking_date === date && booking.booking_time === time
    );
  };

  // Get days in month
  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  // Get first day of month
  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const daysInMonth = getDaysInMonth(currentMonth);
  const firstDayOfMonth = getFirstDayOfMonth(currentMonth);
  const days = [];

  // Add empty cells for days before month starts
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(null);
  }

  // Add days of month
  for (let day = 1; day <= daysInMonth; day++) {
    days.push(day);
  }

  const dateString = selectedDate ? selectedDate.split('-') : null;
  const selectedDateObj = dateString ? new Date(parseInt(dateString[0]), parseInt(dateString[1]) - 1, parseInt(dateString[2])) : null;

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const handleDaySelect = (day) => {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    const dateStr = date.toISOString().split('T')[0];
    onDateTimeSelect(dateStr, null);
  };

  const handleTimeSelect = (time) => {
    if (selectedDate) {
      onDateTimeSelect(selectedDate, time);
    }
  };

  const monthName = currentMonth.toLocaleDateString('ja-JP', { month: 'long', year: 'numeric' });
  const weekDays = ['日', '月', '火', '水', '木', '金', '土'];

  const getAvailableSlotsCount = (day) => {
    if (!day) return 0;
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    const dateStr = date.toISOString().split('T')[0];
    const bookedSlots = timeSlots.filter(slot => isTimeSlotBooked(dateStr, slot)).length;
    return timeSlots.length - bookedSlots;
  };

  const isTodayOrLater = (day) => {
    if (!day) return false;
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date >= today;
  };

  return (
    <div className="space-y-6">
      {/* Calendar */}
      <motion.div
        className="bg-white rounded-2xl p-6 border border-pink-100 shadow-lg shadow-pink-100/30"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={handlePrevMonth}
            className="p-2 hover:bg-pink-50 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h3 className="text-xl font-bold text-gray-800">{monthName}</h3>
          <button
            onClick={handleNextMonth}
            className="p-2 hover:bg-pink-50 rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Week Days */}
        <div className="grid grid-cols-7 gap-2 mb-4">
          {weekDays.map(day => (
            <div key={day} className="text-center text-sm font-semibold text-gray-600 py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7 gap-2">
          {days.map((day, idx) => {
            if (day === null) {
              return <div key={`empty-${idx}`} />;
            }

            const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
            const dateStr = date.toISOString().split('T')[0];
            const isSelected = selectedDateObj && selectedDateObj.toDateString() === date.toDateString();
            const isSelectable = isTodayOrLater(day);
            const availableSlots = getAvailableSlotsCount(day);
            const hasAvailability = availableSlots > 0;

            return (
              <motion.button
                key={day}
                onClick={() => isSelectable && handleDaySelect(day)}
                disabled={!isSelectable}
                className={`aspect-square rounded-lg flex flex-col items-center justify-center text-sm font-medium transition-all ${
                  isSelected
                    ? 'bg-gradient-to-br from-pink-400 to-pink-500 text-white shadow-lg shadow-pink-200'
                    : isSelectable && hasAvailability
                    ? 'bg-white border-2 border-pink-200 text-gray-800 hover:border-pink-400 hover:bg-pink-50'
                    : isSelectable && !hasAvailability
                    ? 'bg-gray-100 border-2 border-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-gray-50 text-gray-300 cursor-not-allowed'
                }`}
                whileHover={isSelectable ? { scale: 1.05 } : {}}
              >
                <span>{day}</span>
                {isSelectable && (
                  <span className={`text-xs mt-1 ${isSelected ? 'text-white' : hasAvailability ? 'text-pink-600' : 'text-gray-400'}`}>
                    {availableSlots}件
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>

        <div className="mt-6 pt-6 border-t border-pink-100 flex gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-gradient-to-br from-pink-400 to-pink-500" />
            <span className="text-gray-600">選択日</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded border-2 border-pink-200" />
            <span className="text-gray-600">空きあり</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-gray-100 border-2 border-gray-200" />
            <span className="text-gray-400">満席</span>
          </div>
        </div>
      </motion.div>

      {/* Time Slots */}
      {selectedDate && (
        <motion.div
          className="bg-gradient-to-br from-pink-50 to-white rounded-2xl p-6 border border-pink-100"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-pink-500" />
            <h3 className="text-lg font-bold text-gray-800">
              {selectedDate}の時間帯を選ぶ
            </h3>
          </div>

          <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
            {timeSlots.map(time => {
              const isBooked = isTimeSlotBooked(selectedDate, time);
              const isSelected = selectedTime === time;

              return (
                <motion.button
                  key={time}
                  onClick={() => !isBooked && handleTimeSelect(time)}
                  disabled={isBooked}
                  className={`py-3 rounded-lg font-medium text-sm transition-all ${
                    isSelected
                      ? 'bg-gradient-to-r from-pink-400 to-pink-500 text-white shadow-lg shadow-pink-200'
                      : isBooked
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed border-2 border-gray-200'
                      : 'bg-white border-2 border-pink-200 text-gray-800 hover:border-pink-400 hover:bg-pink-50'
                  }`}
                  whileHover={!isBooked ? { scale: 1.05 } : {}}
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>{time}</span>
                    {isBooked && <X className="w-3 h-3" />}
                    {isSelected && <Check className="w-4 h-4" />}
                  </div>
                </motion.button>
              );
            })}
          </div>

          {!timeSlots.some(slot => !isTimeSlotBooked(selectedDate, slot)) && (
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
              この日はすべての時間帯が予約されています。別の日をお選びください。
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}