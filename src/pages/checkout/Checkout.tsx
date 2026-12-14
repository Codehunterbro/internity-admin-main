
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Check, CreditCard, Lock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { v4 as uuidv4 } from 'uuid';

// Selected courses (mock data - would come from context/state in a real app)
const selectedCourses = [
  {
    id: 1,
    title: "Web Development",
    price: 1299,
    image: "/lovable-uploads/b6ac6e60-8e3e-44b5-bb6e-7c21d7117e04.png",
  },
  {
    id: 2,
    title: "UI/UX Design",
    price: 1199,
    image: "/lovable-uploads/bc525dd2-8b3b-4926-9785-ddb76c4e8897.png",
  },
  {
    id: 3,
    title: "Data Science & Analytics",
    price: 1399,
    image: "/lovable-uploads/159efcea-2666-4aaa-8116-8fae861f3643.png",
  }
];

const formSchema = z.object({
  cardName: z.string().min(3, { message: "Cardholder name is required" }),
  cardNumber: z.string()
    .min(16, { message: "Card number must be 16 digits" })
    .max(19, { message: "Card number must be at most 19 characters" })
    .regex(/^[\d\s-]+$/, { message: "Card number can only contain digits, spaces, or dashes" }),
  expDate: z.string()
    .regex(/^(0[1-9]|1[0-2])\/\d{2}$/, { message: "Expiry date must be in MM/YY format" }),
  cvv: z.string()
    .min(3, { message: "CVV must be 3 or 4 digits" })
    .max(4, { message: "CVV must be 3 or 4 digits" })
    .regex(/^\d+$/, { message: "CVV must contain only digits" }),
  country: z.string().min(2, { message: "Country is required" }),
  postalCode: z.string().min(3, { message: "Postal/ZIP code is required" }),
});

const Checkout = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Calculate cart totals
  const subtotal = selectedCourses.reduce((total, course) => total + course.price, 0);
  const discount = subtotal * 0.10; // 10% discount
  const total = subtotal - discount;
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      cardName: "",
      cardNumber: "",
      expDate: "",
      cvv: "",
      country: "",
      postalCode: "",
    },
  });
  
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    console.log("Payment form values:", values);
    setIsProcessing(true);
    
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Authentication error",
          description: "You must be logged in to make a purchase.",
          variant: "destructive"
        });
        setIsProcessing(false);
        return;
      }
      
      // Generate a transaction ID
      const transactionId = `TRX-${uuidv4().substring(0, 8).toUpperCase()}`;
      
      // Process each course in the cart
      for (const course of selectedCourses) {
        // Save transaction record
        const { error: transactionError } = await supabase
          .from('student_transactions')
          .insert({
            user_id: user.id,
            course_id: course.id.toString(), // Convert to string for UUID compatibility
            amount: course.price,
            transaction_id: transactionId,
            receipt_url: `https://receipts.example.com/${transactionId}` // Mock receipt URL
          });
          
        if (transactionError) {
          console.error("Error saving transaction:", transactionError);
          toast({
            title: "Transaction Error",
            description: "Failed to save transaction details. Please try again.",
            variant: "destructive"
          });
          setIsProcessing(false);
          return;
        }
        
        // Save purchased course
        const { error: purchaseError } = await supabase
          .from('purchased_courses')
          .insert({
            user_id: user.id,
            course_id: course.id.toString(), // Convert to string for UUID compatibility
            title: course.title,
            image: course.image,
            totallessons: 0, // This would be calculated in a real app
            lessonscompleted: 0
          });
          
        if (purchaseError) {
          console.error("Error saving purchased course:", purchaseError);
          toast({
            title: "Purchase Error",
            description: "Failed to save course enrollment. Please contact support.",
            variant: "destructive"
          });
          setIsProcessing(false);
          return;
        }
      }
      
      toast({
        title: "Payment successful!",
        description: "Your enrollment has been confirmed.",
      });
      
      // Wait a moment to show success message before redirecting
      setTimeout(() => {
        navigate('/learn');
      }, 2000);
      
    } catch (error) {
      console.error("Payment processing error:", error);
      toast({
        title: "Payment processing failed",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive"
      });
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Checkout</h1>
            <p className="text-muted-foreground">Complete your enrollment in our 12-month program</p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Order Summary */}
            <div className="lg:col-span-1 order-2 lg:order-1">
              <Card>
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                  <CardDescription>Review your selection</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {selectedCourses.map((course) => (
                      <div key={course.id} className="flex items-center space-x-3">
                        <img 
                          src={course.image} 
                          alt={course.title}
                          className="w-16 h-16 object-cover rounded-md"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm truncate">{course.title}</h4>
                          <p className="text-brand-purple font-bold">${course.price}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="border-t border-gray-200 mt-6 pt-4 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>${subtotal}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Bundle discount</span>
                      <span className="text-green-600">-${discount}</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg pt-2 border-t border-gray-200 mt-2">
                      <span>Total</span>
                      <span>${total}</span>
                    </div>
                  </div>
                  
                  <div className="mt-6 bg-gray-50 rounded-lg p-4">
                    <h4 className="font-medium text-sm mb-3">Program Benefits:</h4>
                    <ul className="space-y-2">
                      <li className="flex items-start text-sm">
                        <Check className="h-4 w-4 text-green-500 mr-2 mt-0.5" />
                        <span>6 months intensive learning phase</span>
                      </li>
                      <li className="flex items-start text-sm">
                        <Check className="h-4 w-4 text-green-500 mr-2 mt-0.5" />
                        <span>6 months internship with industry partners</span>
                      </li>
                      <li className="flex items-start text-sm">
                        <Check className="h-4 w-4 text-green-500 mr-2 mt-0.5" />
                        <span>Personalized mentorship and career guidance</span>
                      </li>
                      <li className="flex items-start text-sm">
                        <Check className="h-4 w-4 text-green-500 mr-2 mt-0.5" />
                        <span>Industry-recognized certification</span>
                      </li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Payment Form */}
            <div className="lg:col-span-2 order-1 lg:order-2">
              <Card>
                <CardHeader>
                  <CardTitle>Payment Information</CardTitle>
                  <CardDescription>Enter your card details to complete enrollment</CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                      {/* Card Information */}
                      <div className="space-y-4">
                        <FormField
                          control={form.control}
                          name="cardName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Cardholder Name</FormLabel>
                              <FormControl>
                                <Input placeholder="John Doe" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="cardNumber"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Card Number</FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Input 
                                    placeholder="1234 5678 9012 3456" 
                                    {...field} 
                                    onChange={(e) => {
                                      // Format card number with spaces every 4 digits
                                      const value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
                                      const formatted = value.replace(/(.{4})/g, '$1 ').trim();
                                      field.onChange(formatted);
                                    }}
                                    maxLength={19}
                                  />
                                  <CreditCard className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="expDate"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Expiry Date</FormLabel>
                                <FormControl>
                                  <Input 
                                    placeholder="MM/YY" 
                                    {...field} 
                                    onChange={(e) => {
                                      // Format expiry date as MM/YY
                                      let value = e.target.value.replace(/\D/g, '');
                                      if (value.length > 2) {
                                        value = value.slice(0, 2) + '/' + value.slice(2, 4);
                                      }
                                      field.onChange(value);
                                    }}
                                    maxLength={5}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={form.control}
                            name="cvv"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>CVV</FormLabel>
                                <FormControl>
                                  <Input 
                                    placeholder="123" 
                                    type="password" 
                                    {...field} 
                                    onChange={(e) => {
                                      const value = e.target.value.replace(/\D/g, '');
                                      field.onChange(value);
                                    }}
                                    maxLength={4}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                      
                      {/* Billing Details */}
                      <div className="space-y-4 pt-2 border-t border-gray-200">
                        <h3 className="font-medium pt-4">Billing Address</h3>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="country"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Country</FormLabel>
                                <FormControl>
                                  <Input placeholder="United States" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={form.control}
                            name="postalCode"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Postal/ZIP Code</FormLabel>
                                <FormControl>
                                  <Input placeholder="12345" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                      
                      <div className="flex items-center text-sm text-muted-foreground mb-4">
                        <Lock className="h-4 w-4 mr-2" />
                        Your payment information is secure and encrypted
                      </div>
                      
                      <Button 
                        type="submit" 
                        className="w-full py-6 text-base bg-brand-purple hover:bg-brand-purple-hover"
                        disabled={isProcessing}
                      >
                        {isProcessing ? "Processing..." : `Pay $${total} & Enroll Now`}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
