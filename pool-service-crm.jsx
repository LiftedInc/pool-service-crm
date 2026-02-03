import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Phone, MapPin, Droplet, Calendar, DollarSign, Search, Camera, X } from 'lucide-react';

export default function PoolServiceCRM() {
  const [customers, setCustomers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    addressLine: '',
    city: '',
    state: '',
    zipCode: '',
    phone: '',
    poolType: 'Chlorine',
    poolSize: '',
    serviceDay: 'Monday',
    rate: '',
    billingFrequency: 'Monthly',
    notes: '',
    houseImage: null,
    poolImage: null
  });

  // Load customers from storage on mount
  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      const result = await window.storage.get('pool-customers');
      if (result && result.value) {
        setCustomers(JSON.parse(result.value));
      }
    } catch (error) {
      console.log('No existing customers found');
    }
  };

  const saveCustomers = async (updatedCustomers) => {
    try {
      await window.storage.set('pool-customers', JSON.stringify(updatedCustomers));
    } catch (error) {
      console.error('Failed to save customers:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    let updatedCustomers;
    if (editingCustomer) {
      updatedCustomers = customers.map(c => 
        c.id === editingCustomer.id ? { ...formData, id: c.id } : c
      );
    } else {
      const newCustomer = {
        ...formData,
        id: Date.now().toString()
      };
      updatedCustomers = [...customers, newCustomer];
    }
    
    setCustomers(updatedCustomers);
    await saveCustomers(updatedCustomers);
    
    resetForm();
  };

  const handleEdit = (customer) => {
    setEditingCustomer(customer);
    setFormData(customer);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this customer?')) {
      const updatedCustomers = customers.filter(c => c.id !== id);
      setCustomers(updatedCustomers);
      await saveCustomers(updatedCustomers);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      addressLine: '',
      city: '',
      state: '',
      zipCode: '',
      phone: '',
      poolType: 'Chlorine',
      poolSize: '',
      serviceDay: 'Monday',
      rate: '',
      billingFrequency: 'Monthly',
      notes: '',
      houseImage: null,
      poolImage: null
    });
    setEditingCustomer(null);
    setShowForm(false);
  };

  // Handle image upload and convert to base64
  const handleImageUpload = (e, imageType) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (limit to 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({...formData, [imageType]: reader.result});
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove image
  const removeImage = (imageType) => {
    setFormData({...formData, [imageType]: null});
  };

  // Helper function to get formatted full address
  const getFullAddress = (customer) => {
    const parts = [customer.addressLine, customer.city, customer.state, customer.zipCode].filter(Boolean);
    return parts.join(', ');
  };

  // Convert any billing frequency to monthly equivalent
  const getMonthlyEquivalent = (rate, frequency) => {
    const rateNum = parseFloat(rate) || 0;
    switch(frequency) {
      case 'Weekly': return rateNum * 4.33; // average weeks per month
      case 'Bi-Weekly': return rateNum * 2.17; // average bi-weeks per month
      case 'Monthly': return rateNum;
      case 'Quarterly': return rateNum / 3;
      case 'Bi-Annually': return rateNum / 6;
      case 'Annually': return rateNum / 12;
      case 'One-Time': return 0; // one-time doesn't count toward recurring revenue
      default: return rateNum;
    }
  };

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.addressLine?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.state?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.zipCode?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const groupedByDay = filteredCustomers.reduce((acc, customer) => {
    const day = customer.serviceDay;
    if (!acc[day]) acc[day] = [];
    acc[day].push(customer);
    return acc;
  }, {});

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <Droplet className="w-10 h-10" />
            <div>
              <h1 className="text-3xl font-bold">Pool Service Pro CRM</h1>
              <p className="text-blue-100 text-sm">Manage your pool service routes & customers</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Customers</p>
                <p className="text-3xl font-bold text-gray-800">{customers.length}</p>
              </div>
              <Droplet className="w-12 h-12 text-blue-500 opacity-20" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Monthly Revenue</p>
                <p className="text-3xl font-bold text-gray-800">
                  ${customers.reduce((sum, c) => sum + getMonthlyEquivalent(c.rate, c.billingFrequency), 0).toFixed(2)}
                </p>
              </div>
              <DollarSign className="w-12 h-12 text-green-500 opacity-20" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-cyan-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">This Week's Routes</p>
                <p className="text-3xl font-bold text-gray-800">5</p>
              </div>
              <Calendar className="w-12 h-12 text-cyan-500 opacity-20" />
            </div>
          </div>
        </div>

        {/* Search and Add Button */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search customers by name or address..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2 justify-center transition-colors shadow-md"
          >
            <Plus className="w-5 h-5" />
            Add New Customer
          </button>
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8 border-t-4 border-blue-500">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <Droplet className="w-6 h-6 text-blue-600" />
              {editingCustomer ? 'Edit Customer' : 'Add New Customer'}
            </h2>
            
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="John Smith"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    placeholder="(555) 123-4567"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Street Address *
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={formData.addressLine}
                    onChange={(e) => setFormData({...formData, addressLine: e.target.value})}
                    placeholder="123 Main Street"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={formData.city}
                    onChange={(e) => setFormData({...formData, city: e.target.value})}
                    placeholder="Los Angeles"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    State *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength="2"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent uppercase"
                    value={formData.state}
                    onChange={(e) => setFormData({...formData, state: e.target.value.toUpperCase()})}
                    placeholder="CA"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    ZIP Code *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength="10"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={formData.zipCode}
                    onChange={(e) => setFormData({...formData, zipCode: e.target.value})}
                    placeholder="90210"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Pool Type *
                  </label>
                  <select
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={formData.poolType}
                    onChange={(e) => setFormData({...formData, poolType: e.target.value})}
                  >
                    <option>Chlorine</option>
                    <option>Saltwater</option>
                    <option>Mineral</option>
                    <option>Ozone</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Pool Size (gallons)
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={formData.poolSize}
                    onChange={(e) => setFormData({...formData, poolSize: e.target.value})}
                    placeholder="20,000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Service Day *
                  </label>
                  <select
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={formData.serviceDay}
                    onChange={(e) => setFormData({...formData, serviceDay: e.target.value})}
                  >
                    <option>Monday</option>
                    <option>Tuesday</option>
                    <option>Wednesday</option>
                    <option>Thursday</option>
                    <option>Friday</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Service Rate *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                    <input
                      type="number"
                      step="0.01"
                      required
                      className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={formData.rate}
                      onChange={(e) => setFormData({...formData, rate: e.target.value})}
                      placeholder="125.00"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Billing Frequency *
                  </label>
                  <select
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={formData.billingFrequency}
                    onChange={(e) => setFormData({...formData, billingFrequency: e.target.value})}
                  >
                    <option>Weekly</option>
                    <option>Bi-Weekly</option>
                    <option>Monthly</option>
                    <option>Quarterly</option>
                    <option>Bi-Annually</option>
                    <option>Annually</option>
                    <option>One-Time</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Photo of House Front
                  </label>
                  <div className="flex items-start gap-4">
                    {formData.houseImage ? (
                      <div className="relative">
                        <img 
                          src={formData.houseImage} 
                          alt="House front" 
                          className="w-48 h-48 object-cover rounded-lg border-2 border-gray-300"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage('houseImage')}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="w-48 h-48 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors">
                        <Camera className="w-12 h-12 text-gray-400 mb-2" />
                        <span className="text-sm text-gray-500">Upload Photo</span>
                        <span className="text-xs text-gray-400 mt-1">Max 5MB</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageUpload(e, 'houseImage')}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Photo of Pool
                  </label>
                  <div className="flex items-start gap-4">
                    {formData.poolImage ? (
                      <div className="relative">
                        <img 
                          src={formData.poolImage} 
                          alt="Pool" 
                          className="w-48 h-48 object-cover rounded-lg border-2 border-gray-300"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage('poolImage')}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="w-48 h-48 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors">
                        <Camera className="w-12 h-12 text-gray-400 mb-2" />
                        <span className="text-sm text-gray-500">Upload Photo</span>
                        <span className="text-xs text-gray-400 mt-1">Max 5MB</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageUpload(e, 'poolImage')}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Service Notes
                  </label>
                  <textarea
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows="3"
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    placeholder="Gate code, special instructions, equipment notes..."
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
                >
                  {editingCustomer ? 'Update Customer' : 'Add Customer'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-2 rounded-lg font-semibold transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Customer List by Service Day */}
        <div className="space-y-6">
          {daysOfWeek.map(day => {
            const dayCustomers = groupedByDay[day] || [];
            if (dayCustomers.length === 0 && !searchTerm) return null;
            
            return (
              <div key={day} className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-6 py-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  <h3 className="text-xl font-bold">{day}</h3>
                  <span className="ml-auto bg-white text-blue-600 px-3 py-1 rounded-full text-sm font-semibold">
                    {dayCustomers.length} {dayCustomers.length === 1 ? 'stop' : 'stops'}
                  </span>
                </div>
                
                {dayCustomers.length > 0 ? (
                  <div className="divide-y divide-gray-200">
                    {dayCustomers.map(customer => (
                      <div key={customer.id} className="p-6 hover:bg-blue-50 transition-colors">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h4 className="text-lg font-bold text-gray-800 mb-3">{customer.name}</h4>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                              <div className="flex items-start gap-2 text-gray-600">
                                <MapPin className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                                <div>
                                  <div>{customer.addressLine}</div>
                                  <div>{customer.city}, {customer.state} {customer.zipCode}</div>
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-2 text-gray-600">
                                <Phone className="w-4 h-4 text-blue-500" />
                                <span>{customer.phone}</span>
                              </div>
                              
                              <div className="flex items-center gap-2 text-gray-600">
                                <Droplet className="w-4 h-4 text-blue-500" />
                                <span>{customer.poolType} Pool</span>
                                {customer.poolSize && <span className="text-gray-400">({customer.poolSize} gal)</span>}
                              </div>
                              
                              <div className="flex items-center gap-2 text-gray-600">
                                <DollarSign className="w-4 h-4 text-green-500" />
                                <span className="font-semibold text-green-600">
                                  ${customer.rate}/{customer.billingFrequency}
                                </span>
                              </div>
                            </div>
                            
                            {customer.notes && (
                              <div className="mt-3 p-3 bg-yellow-50 border-l-4 border-yellow-400 rounded">
                                <p className="text-sm text-gray-700"><strong>Notes:</strong> {customer.notes}</p>
                              </div>
                            )}

                            {(customer.houseImage || customer.poolImage) && (
                              <div className="mt-4 flex gap-4">
                                {customer.houseImage && (
                                  <div>
                                    <p className="text-xs font-semibold text-gray-500 mb-1">House Front</p>
                                    <img 
                                      src={customer.houseImage} 
                                      alt="House front" 
                                      className="w-32 h-32 object-cover rounded-lg border-2 border-gray-200 cursor-pointer hover:border-blue-500 transition-colors"
                                      onClick={() => window.open(customer.houseImage, '_blank')}
                                    />
                                  </div>
                                )}
                                {customer.poolImage && (
                                  <div>
                                    <p className="text-xs font-semibold text-gray-500 mb-1">Pool</p>
                                    <img 
                                      src={customer.poolImage} 
                                      alt="Pool" 
                                      className="w-32 h-32 object-cover rounded-lg border-2 border-gray-200 cursor-pointer hover:border-blue-500 transition-colors"
                                      onClick={() => window.open(customer.poolImage, '_blank')}
                                    />
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                          
                          <div className="flex gap-2 ml-4">
                            <button
                              onClick={() => handleEdit(customer)}
                              className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                              title="Edit"
                            >
                              <Edit2 className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => handleDelete(customer.id)}
                              className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-gray-500">
                    No customers scheduled for {day}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {customers.length === 0 && (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <Droplet className="w-16 h-16 text-blue-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">No Customers Yet</h3>
            <p className="text-gray-600 mb-6">Get started by adding your first pool service customer!</p>
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add Your First Customer
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
