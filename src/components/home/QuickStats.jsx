import { ClockIcon, TruckIcon, ShieldCheckIcon, CurrencyRupeeIcon } from '@heroicons/react/24/outline';

export default function QuickStats() {
  // Stats data
  const stats = [
    {
      id: 1,
      title: 'Fast Delivery',
      description: 'Delivery in 10-15 minutes',
      icon: ClockIcon,
      color: 'text-primary'
    },
    {
      id: 2,
      title: 'Free Shipping',
      description: 'On orders above ₹500',
      icon: TruckIcon,
      color: 'text-green-600'
    },
    {
      id: 3,
      title: 'Secure Payments',
      description: 'Multiple payment options',
      icon: ShieldCheckIcon,
      color: 'text-blue-600'
    },
    {
      id: 4,
      title: 'Best Prices',
      description: 'Guaranteed lowest prices',
      icon: CurrencyRupeeIcon,
      color: 'text-purple-600'
    }
  ];

  return (
    <section className="py-8 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {stats.map((stat) => (
            <div 
              key={stat.id} 
              className="bg-white p-4 rounded-lg shadow-sm flex flex-col items-center text-center hover:shadow-md transition-shadow"
            >
              <div className={`${stat.color} mb-3`}>
                <stat.icon className="h-8 w-8" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{stat.title}</h3>
              <p className="text-sm text-gray-600">{stat.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
