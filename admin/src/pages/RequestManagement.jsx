import { useState, useEffect } from 'react';
import { FiUser, FiMail, FiPhone, FiMapPin, FiBriefcase, FiShield, FiCheck, FiX, FiTrash2, FiEye, FiXCircle, FiUsers } from 'react-icons/fi';
import { companyService, employeeAdminService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from '../components/Toast';

const RequestManagement = () => {
  const { notifications } = useAuth();
  const [requests, setRequests] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [employeeRequests, setEmployeeRequests] = useState([]);
  const [approvedEmployees, setApprovedEmployees] = useState([]);
  const [activeTab, setActiveTab] = useState('requests');
  const [loading, setLoading] = useState(true);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectingId, setRejectingId] = useState(null);
  const [rejectingType, setRejectingType] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchRequests = async () => {
    try {
      const response = await companyService.getPendingRequests();
      setRequests(response.data.requests);
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      const response = await companyService.getAllCompanies({ search: searchTerm });
      setCompanies(response.data.companies);
    } catch (error) {
      console.error('Error fetching companies:', error);
    }
  };

  const fetchEmployeeRequests = async () => {
    try {
      const response = await employeeAdminService.getPendingEmployees();
      setEmployeeRequests(response.data.employees);
    } catch (error) {
      console.error('Error fetching employee requests:', error);
    }
  };

  const fetchApprovedEmployees = async () => {
    try {
      const response = await employeeAdminService.getAllEmployees({ search: searchTerm });
      setApprovedEmployees(response.data.employees);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  useEffect(() => {
    fetchRequests();
    fetchCompanies();
    fetchEmployeeRequests();
    fetchApprovedEmployees();
  }, []);

  useEffect(() => {
    if (activeTab === 'companies') {
      fetchCompanies();
    } else if (activeTab === 'employees') {
      fetchEmployeeRequests();
    } else if (activeTab === 'approvedEmployees') {
      fetchApprovedEmployees();
    }
  }, [activeTab, searchTerm]);

  const handleApproveCompany = async (id) => {
    if (!window.confirm('Are you sure you want to approve this company?')) return;
    
    try {
      await companyService.approveCompany(id);
      setRequests(prev => prev.filter(r => r._id !== id));
      fetchCompanies();
      toast.success('Company approved successfully');
    } catch (error) {
      toast.error('Error approving company');
    }
  };

  const handleRejectCompany = async () => {
    if (!rejectReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }

    try {
      await companyService.rejectCompany(rejectingId, rejectReason);
      setRequests(prev => prev.filter(r => r._id !== rejectingId));
      setShowRejectModal(false);
      setRejectReason('');
      setRejectingId(null);
      setRejectingType(null);
      fetchCompanies();
      toast.success('Company rejected');
    } catch (error) {
      toast.error('Error rejecting company');
    }
  };

  const handleDeleteCompany = async (id) => {
    if (!window.confirm('Are you sure you want to delete this company? This action cannot be undone.')) return;
    
    try {
      await companyService.deleteCompany(id);
      setRequests(prev => prev.filter(r => r._id !== id));
      setCompanies(prev => prev.filter(c => c._id !== id));
      toast.success('Company deleted');
    } catch (error) {
      toast.error('Error deleting company');
    }
  };

  const handleToggleCompanyStatus = async (id) => {
    try {
      await companyService.toggleCompanyStatus(id);
      fetchCompanies();
      toast.success('Status updated');
    } catch (error) {
      toast.error('Error updating status');
    }
  };

  const handleApproveEmployee = async (id) => {
    if (!window.confirm('Are you sure you want to approve this employee?')) return;
    
    try {
      await employeeAdminService.approveEmployee(id);
      setEmployeeRequests(prev => prev.filter(r => r._id !== id));
      fetchApprovedEmployees();
      toast.success('Employee approved successfully');
    } catch (error) {
      toast.error('Error approving employee');
    }
  };

  const handleRejectEmployee = async () => {
    if (!rejectReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }

    try {
      await employeeAdminService.rejectEmployee(rejectingId, rejectReason);
      setEmployeeRequests(prev => prev.filter(r => r._id !== rejectingId));
      setShowRejectModal(false);
      setRejectReason('');
      setRejectingId(null);
      setRejectingType(null);
      fetchApprovedEmployees();
      toast.success('Employee rejected');
    } catch (error) {
      toast.error('Error rejecting employee');
    }
  };

  const handleDeleteEmployee = async (id) => {
    if (!window.confirm('Are you sure you want to delete this employee? This action cannot be undone.')) return;
    
    try {
      await employeeAdminService.deleteEmployee(id);
      setApprovedEmployees(prev => prev.filter(e => e._id !== id));
      toast.success('Employee deleted successfully');
    } catch (error) {
      toast.error('Error deleting employee');
    }
  };

  const openRejectModal = (id, type) => {
    setRejectingId(id);
    setRejectingType(type);
    setShowRejectModal(true);
  };

  const getStatusBadge = (status) => {
    const colors = {
      PENDING: 'bg-yellow-100 text-yellow-700',
      APPROVED: 'bg-green-100 text-green-700',
      REJECTED: 'bg-red-100 text-red-700'
    };
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[status] || colors.PENDING}`}>
        {status}
      </span>
    );
  };

  const renderCompanyRequestCard = (request) => (
    <div key={request._id} className="bg-white rounded-xl shadow-sm border overflow-hidden">
      <div className="p-4 border-b bg-gray-50">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-800">{request.name}</h3>
          {getStatusBadge(request.status)}
        </div>
      </div>
      <div className="p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FiUser className="w-4 h-4" />
          <span>{request.owner}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FiMail className="w-4 h-4" />
          <span className="truncate">{request.email}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FiPhone className="w-4 h-4" />
          <span>{request.phone}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FiBriefcase className="w-4 h-4" />
          <span>{request.industry}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FiShield className="w-4 h-4" />
          <span>{request.size} employees</span>
        </div>
      </div>
      <div className="p-4 border-t bg-gray-50 flex gap-2">
        <button
          onClick={() => setSelectedCompany(request)}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
        >
          <FiEye className="w-4 h-4" />
          View
        </button>
        <button
          onClick={() => handleApproveCompany(request._id)}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <FiCheck className="w-4 h-4" />
          Approve
        </button>
        <button
          onClick={() => openRejectModal(request._id, 'company')}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          <FiX className="w-4 h-4" />
          Reject
        </button>
      </div>
    </div>
  );

  const renderEmployeeRequestCard = (employee) => (
    <div key={employee._id} className="bg-white rounded-xl shadow-sm border overflow-hidden">
      <div className="p-4 border-b bg-gray-50">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-800">{employee.fullName}</h3>
          {getStatusBadge(employee.status)}
        </div>
      </div>
      <div className="p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FiMail className="w-4 h-4" />
          <span className="truncate">{employee.email}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FiPhone className="w-4 h-4" />
          <span>{employee.phone}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FiBriefcase className="w-4 h-4" />
          <span>{employee.department}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FiShield className="w-4 h-4" />
          <span>{employee.designation}</span>
        </div>
      </div>
      <div className="p-4 border-t bg-gray-50 flex gap-2">
        <button
          onClick={() => setSelectedEmployee(employee)}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
        >
          <FiEye className="w-4 h-4" />
          View
        </button>
        <button
          onClick={() => handleApproveEmployee(employee._id)}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <FiCheck className="w-4 h-4" />
          Approve
        </button>
        <button
          onClick={() => openRejectModal(employee._id, 'employee')}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          <FiX className="w-4 h-4" />
          Reject
        </button>
      </div>
    </div>
  );

  const renderApprovedEmployeeCard = (employee) => (
    <div key={employee._id} className="bg-white rounded-xl shadow-sm border overflow-hidden">
      <div className="p-4 border-b bg-gray-50">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-800">{employee.fullName}</h3>
          {getStatusBadge(employee.status)}
        </div>
      </div>
      <div className="p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FiMail className="w-4 h-4" />
          <span className="truncate">{employee.email}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FiPhone className="w-4 h-4" />
          <span>{employee.phone}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FiBriefcase className="w-4 h-4" />
          <span>{employee.department}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span className={`px-2 py-0.5 text-xs rounded-full ${
            employee.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}>
            {employee.isActive ? 'Active' : 'Inactive'}
          </span>
        </div>
      </div>
      <div className="p-4 border-t bg-gray-50">
        <button
          onClick={() => handleDeleteEmployee(employee._id)}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          <FiTrash2 className="w-4 h-4" />
          Delete
        </button>
      </div>
    </div>
  );

  const renderCompanyCard = (company) => (
    <div key={company._id} className="bg-white rounded-xl shadow-sm border overflow-hidden">
      <div className="p-4 border-b bg-gray-50">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-800">{company.name}</h3>
          {getStatusBadge(company.status)}
        </div>
      </div>
      <div className="p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FiUser className="w-4 h-4" />
          <span>{company.owner}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FiMail className="w-4 h-4" />
          <span className="truncate">{company.email}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FiBriefcase className="w-4 h-4" />
          <span>{company.industry}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className={`px-2 py-0.5 text-xs rounded-full ${
            company.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}>
            {company.isActive ? 'Active' : 'Inactive'}
          </span>
        </div>
      </div>
      <div className="p-4 border-t bg-gray-50 flex gap-2">
        <button
          onClick={() => setSelectedCompany(company)}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
        >
          <FiEye className="w-4 h-4" />
          View
        </button>
        <button
          onClick={() => handleToggleCompanyStatus(company._id)}
          className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg transition-colors ${
            company.isActive
              ? 'bg-orange-100 text-orange-700 hover:bg-orange-200'
              : 'bg-green-100 text-green-700 hover:bg-green-200'
          }`}
        >
          {company.isActive ? 'Deactivate' : 'Activate'}
        </button>
        <button
          onClick={() => handleDeleteCompany(company._id)}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          <FiTrash2 className="w-4 h-4" />
          Delete
        </button>
      </div>
    </div>
  );

  const renderEmptyState = (icon, message) => (
    <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
        {icon}
      </div>
      <p className="text-gray-500">{message}</p>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Request Management</h1>
          <p className="text-gray-500">Manage company and employee registration requests</p>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setActiveTab('requests')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'requests'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-100 border'
          }`}
        >
          Company Requests ({requests.length})
        </button>
        <button
          onClick={() => setActiveTab('companies')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'companies'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-100 border'
          }`}
        >
          Manage Companies ({companies.length})
        </button>
        <button
          onClick={() => setActiveTab('employees')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'employees'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-100 border'
          }`}
        >
          Employee Requests ({employeeRequests.length})
        </button>
        <button
          onClick={() => setActiveTab('approvedEmployees')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'approvedEmployees'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-100 border'
          }`}
        >
          Manage Employees ({approvedEmployees.length})
        </button>
      </div>

      {(activeTab === 'companies' || activeTab === 'approvedEmployees') && (
        <div className="bg-white rounded-xl shadow-sm border p-4">
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full max-w-xs px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : activeTab === 'requests' ? (
        requests.length === 0 ? (
          renderEmptyState(<FiUser className="w-8 h-8 text-gray-400" />, 'No pending requests')
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {requests.map(renderCompanyRequestCard)}
          </div>
        )
      ) : activeTab === 'companies' ? (
        companies.length === 0 ? (
          renderEmptyState(<FiBriefcase className="w-8 h-8 text-gray-400" />, 'No companies found')
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {companies.map(renderCompanyCard)}
          </div>
        )
      ) : activeTab === 'employees' ? (
        employeeRequests.length === 0 ? (
          renderEmptyState(<FiUsers className="w-8 h-8 text-gray-400" />, 'No employee requests')
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {employeeRequests.map(renderEmployeeRequestCard)}
          </div>
        )
      ) : (
        approvedEmployees.length === 0 ? (
          renderEmptyState(<FiUsers className="w-8 h-8 text-gray-400" />, 'No approved employees')
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {approvedEmployees.map(renderApprovedEmployeeCard)}
          </div>
        )
      )}

      {selectedCompany && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-800">Company Details</h2>
                <button
                  onClick={() => setSelectedCompany(null)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-500">Company Name</label>
                  <p className="font-medium text-gray-800">{selectedCompany.name}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Owner Name</label>
                  <p className="font-medium text-gray-800">{selectedCompany.owner}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Email</label>
                  <p className="font-medium text-gray-800">{selectedCompany.email}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Phone</label>
                  <p className="font-medium text-gray-800">{selectedCompany.phone}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Industry</label>
                  <p className="font-medium text-gray-800">{selectedCompany.industry}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Company Size</label>
                  <p className="font-medium text-gray-800">{selectedCompany.size} employees</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">GST Number</label>
                  <p className="font-medium text-gray-800">{selectedCompany.gst}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Status</label>
                  <div className="mt-1">{getStatusBadge(selectedCompany.status)}</div>
                </div>
                <div className="col-span-2">
                  <label className="text-sm text-gray-500">Address</label>
                  <p className="font-medium text-gray-800">{selectedCompany.address}</p>
                </div>
                {selectedCompany.rejectionReason && (
                  <div className="col-span-2">
                    <label className="text-sm text-gray-500">Rejection Reason</label>
                    <p className="font-medium text-red-600">{selectedCompany.rejectionReason}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedEmployee && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-800">Employee Details</h2>
                <button
                  onClick={() => setSelectedEmployee(null)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-500">Full Name</label>
                  <p className="font-medium text-gray-800">{selectedEmployee.fullName}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Email</label>
                  <p className="font-medium text-gray-800">{selectedEmployee.email}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Phone</label>
                  <p className="font-medium text-gray-800">{selectedEmployee.phone}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Department</label>
                  <p className="font-medium text-gray-800">{selectedEmployee.department}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Designation</label>
                  <p className="font-medium text-gray-800">{selectedEmployee.designation}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Status</label>
                  <div className="mt-1">{getStatusBadge(selectedEmployee.status)}</div>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Registration Date</label>
                  <p className="font-medium text-gray-800">
                    {selectedEmployee.createdAt ? new Date(selectedEmployee.createdAt).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
                {selectedEmployee.rejectionReason && (
                  <div className="col-span-2">
                    <label className="text-sm text-gray-500">Rejection Reason</label>
                    <p className="font-medium text-red-600">{selectedEmployee.rejectionReason}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="p-6 border-b">
              <div className="flex items-center gap-2">
                <FiXCircle className="w-6 h-6 text-red-600" />
                <h2 className="text-xl font-semibold text-gray-800">
                  Reject {rejectingType === 'employee' ? 'Employee' : 'Company'}
                </h2>
              </div>
            </div>
            <div className="p-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for rejection
              </label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                rows="4"
                placeholder="Enter reason for rejection..."
              />
            </div>
            <div className="p-6 border-t flex gap-3">
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectReason('');
                  setRejectingId(null);
                  setRejectingType(null);
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={rejectingType === 'employee' ? handleRejectEmployee : handleRejectCompany}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RequestManagement;
