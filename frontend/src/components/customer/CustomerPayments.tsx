import React from 'react';
import { CreditCard, Edit, Trash2, Plus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface PaymentMethod {
  id: number;
  type: string;
  last4: string;
  expiryMonth: string;
  expiryYear: string;
  isDefault: boolean;
}

interface CustomerPaymentsProps {
  paymentMethods: PaymentMethod[];
  handlePaymentAction: (action: string, cardType: string) => void;
}

const CustomerPayments: React.FC<CustomerPaymentsProps> = ({
  paymentMethods,
  handlePaymentAction
}) => {
  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-900">Payment Methods</h2>
        <Button
          onClick={() => handlePaymentAction('Add', 'New')}
          className="bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700 text-white shadow-lg"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add New Card
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {paymentMethods.map((payment) => (
          <Card key={payment.id} className="hover:shadow-xl transition-all duration-300 bg-white/80 backdrop-blur-sm border border-gray-100/50">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-10 bg-gradient-to-r from-purple-500 to-blue-600 rounded-lg flex items-center justify-center shadow-lg">
                    <CreditCard className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg">{payment.type}</h3>
                    <p className="text-gray-600">•••• •••• •••• {payment.last4}</p>
                    {payment.isDefault && (
                      <span className="px-3 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium mt-1 inline-block">
                        Default
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePaymentAction('Edit', payment.type)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePaymentAction('Delete', payment.type)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="text-gray-600 text-sm mb-4">
                <p>Expires {payment.expiryMonth}/{payment.expiryYear}</p>
              </div>

              {!payment.isDefault && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePaymentAction('Set as default', payment.type)}
                  className="w-full hover:bg-purple-50 hover:border-purple-200"
                >
                  Set as Default
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default CustomerPayments;
