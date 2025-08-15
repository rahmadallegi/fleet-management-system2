
export const validateDriverForm = (formData: any) => {
  const newErrors: { [key: string]: string } = {};

  if (!formData.firstName.trim()) {
    newErrors.firstName = 'First name is required';
  }
  if (!formData.lastName.trim()) {
    newErrors.lastName = 'Last name is required';
  }
  if (!formData.email.trim()) {
    newErrors.email = 'Email is required';
  } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
    newErrors.email = 'Email is invalid';
  }
  if (!formData.phone.trim()) {
    newErrors.phone = 'Phone number is required';
  }
  if (!formData.employeeId.trim()) {
    newErrors.employeeId = 'Employee ID is required';
  }
  if (!formData.license.number.trim()) {
    newErrors['license.number'] = 'License number is required';
  }
  if (!formData.license.expiryDate) {
    newErrors['license.expiryDate'] = 'License expiry date is required';
  }

  return newErrors;
};
