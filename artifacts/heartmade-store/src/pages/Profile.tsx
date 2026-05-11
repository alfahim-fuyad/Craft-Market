import { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useGetAddresses, useCreateAddress, useDeleteAddress } from '@workspace/api-client-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'wouter';
import { User, MapPin, Package, LogOut, Plus, Trash2, Star } from 'lucide-react';

type Tab = 'profile' | 'addresses' | 'orders';

export function Profile() {
  const { user, logout, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>('profile');
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    fullName: '', phone: '', addressLine1: '', addressLine2: '',
    city: '', state: '', postalCode: '', country: 'United States', isDefault: false
  });

  const { data: addresses, isLoading: addressLoading } = useGetAddresses({
    query: { enabled: isAuthenticated && tab === 'addresses' }
  });

  const createAddr = useCreateAddress({
    mutation: {
      onSuccess: () => {
        toast({ title: 'Address saved!' });
        setShowAddressForm(false);
        setNewAddress({ fullName: '', phone: '', addressLine1: '', addressLine2: '', city: '', state: '', postalCode: '', country: 'United States', isDefault: false });
      },
      onError: (err: any) => toast({ title: err?.data?.error || 'Error', variant: 'destructive' })
    }
  });
  const deleteAddr = useDeleteAddress({
    mutation: { onSuccess: () => toast({ title: 'Address removed' }) }
  });

  if (!isAuthenticated) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-24 text-center">
          <User className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="font-serif text-2xl mb-4">Sign in to view your profile</h2>
          <Link href="/login"><Button>Sign In</Button></Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-10">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-2xl font-serif font-semibold text-primary">
            {user?.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="font-serif text-2xl text-foreground">{user?.name}</h1>
            <p className="text-muted-foreground text-sm">{user?.email}</p>
            {user?.role === 'admin' && (
              <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">Admin</span>
            )}
          </div>
          <Button variant="ghost" size="sm" className="ml-auto text-muted-foreground" onClick={logout}>
            <LogOut className="w-4 h-4 mr-1.5" /> Sign Out
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-border mb-8">
          {([
            { key: 'profile', label: 'Profile', icon: User },
            { key: 'addresses', label: 'Addresses', icon: MapPin },
            { key: 'orders', label: 'Orders', icon: Package },
          ] as const).map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition ${tab === key ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
            >
              <Icon className="w-3.5 h-3.5" /> {label}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {tab === 'profile' && (
          <div className="max-w-sm space-y-5">
            <div className="bg-card border border-border rounded-xl p-6 space-y-4">
              <div className="space-y-1.5">
                <Label>Name</Label>
                <Input value={user?.name || ''} disabled />
              </div>
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input value={user?.email || ''} disabled />
              </div>
              <div className="space-y-1.5">
                <Label>Member since</Label>
                <Input value={user ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long' }) : ''} disabled />
              </div>
            </div>
            {user?.role === 'admin' && (
              <Link href="/admin">
                <Button variant="outline" className="w-full">
                  <Star className="w-3.5 h-3.5 mr-1.5" /> Admin Dashboard
                </Button>
              </Link>
            )}
          </div>
        )}

        {/* Addresses Tab */}
        {tab === 'addresses' && (
          <div className="space-y-4">
            {addressLoading ? (
              [1, 2].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)
            ) : (
              <>
                {addresses?.map(addr => (
                  <div key={addr.id} className="bg-card border border-border rounded-xl p-5 flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium">{addr.fullName}</p>
                        {addr.isDefault && (
                          <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">Default</span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{addr.phone}</p>
                      <p className="text-sm text-muted-foreground">{addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ''}</p>
                      <p className="text-sm text-muted-foreground">{addr.city}, {addr.state} {addr.postalCode}</p>
                      <p className="text-sm text-muted-foreground">{addr.country}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => deleteAddr.mutate({ id: addr.id })}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}

                {!addresses?.length && !showAddressForm && (
                  <p className="text-muted-foreground text-center py-8">No saved addresses yet.</p>
                )}

                {showAddressForm ? (
                  <div className="bg-card border border-border rounded-xl p-6 space-y-4">
                    <h3 className="font-medium">New Address</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5 col-span-2 sm:col-span-1">
                        <Label>Full Name</Label>
                        <Input value={newAddress.fullName} onChange={e => setNewAddress(a => ({ ...a, fullName: e.target.value }))} />
                      </div>
                      <div className="space-y-1.5 col-span-2 sm:col-span-1">
                        <Label>Phone</Label>
                        <Input value={newAddress.phone} onChange={e => setNewAddress(a => ({ ...a, phone: e.target.value }))} />
                      </div>
                      <div className="space-y-1.5 col-span-2">
                        <Label>Address Line 1</Label>
                        <Input value={newAddress.addressLine1} onChange={e => setNewAddress(a => ({ ...a, addressLine1: e.target.value }))} />
                      </div>
                      <div className="space-y-1.5 col-span-2">
                        <Label>Address Line 2 (optional)</Label>
                        <Input value={newAddress.addressLine2} onChange={e => setNewAddress(a => ({ ...a, addressLine2: e.target.value }))} />
                      </div>
                      <div className="space-y-1.5">
                        <Label>City</Label>
                        <Input value={newAddress.city} onChange={e => setNewAddress(a => ({ ...a, city: e.target.value }))} />
                      </div>
                      <div className="space-y-1.5">
                        <Label>State</Label>
                        <Input value={newAddress.state} onChange={e => setNewAddress(a => ({ ...a, state: e.target.value }))} />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Postal Code</Label>
                        <Input value={newAddress.postalCode} onChange={e => setNewAddress(a => ({ ...a, postalCode: e.target.value }))} />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Country</Label>
                        <Input value={newAddress.country} onChange={e => setNewAddress(a => ({ ...a, country: e.target.value }))} />
                      </div>
                    </div>
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={newAddress.isDefault} onChange={e => setNewAddress(a => ({ ...a, isDefault: e.target.checked }))} />
                      Set as default address
                    </label>
                    <div className="flex gap-3">
                      <Button
                        size="sm"
                        disabled={createAddr.isPending || !newAddress.fullName || !newAddress.addressLine1}
                        onClick={() => createAddr.mutate({ data: newAddress })}
                      >
                        {createAddr.isPending ? 'Saving…' : 'Save Address'}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setShowAddressForm(false)}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <Button variant="outline" onClick={() => setShowAddressForm(true)}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add New Address
                  </Button>
                )}
              </>
            )}
          </div>
        )}

        {/* Orders redirect tab */}
        {tab === 'orders' && (
          <div className="text-center py-8">
            <Package className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground mb-4">View all your orders and their status</p>
            <Link href="/orders"><Button>View My Orders</Button></Link>
          </div>
        )}
      </div>
    </Layout>
  );
}
