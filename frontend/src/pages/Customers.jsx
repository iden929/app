import { useState, useEffect } from 'react';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '../components/ui/dialog';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '../components/ui/table';
import { customersApi } from '../lib/api';
import { Plus, Trash2, Users, Search, Phone, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { sq } from 'date-fns/locale';

export default function Customers() {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        notes: ''
    });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        loadCustomers();
    }, []);

    const loadCustomers = async () => {
        try {
            const response = await customersApi.getAll();
            setCustomers(response.data);
        } catch (error) {
            toast.error('Gabim në ngarkim');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async () => {
        try {
            const response = await customersApi.getAll({ search: searchTerm });
            setCustomers(response.data);
        } catch (error) {
            toast.error('Gabim');
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchTerm) {
                handleSearch();
            } else {
                loadCustomers();
            }
        }, 300);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            await customersApi.create(formData);
            toast.success('Klienti u shtua!');
            setIsDialogOpen(false);
            setFormData({ name: '', phone: '', email: '', notes: '' });
            loadCustomers();
        } catch (error) {
            toast.error('Gabim');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('A jeni të sigurt? Të gjitha riparimet e këtij klienti do të mbeten.')) return;
        try {
            await customersApi.delete(id);
            toast.success('U fshi!');
            loadCustomers();
        } catch (error) {
            toast.error('Gabim');
        }
    };

    return (
        <div className="space-y-6" data-testid="customers-page">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-bold tracking-tight">Klientët</h1>
                    <p className="text-muted-foreground">Menaxhoni klientët e servisit</p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="gap-2" data-testid="add-customer-button">
                            <Plus className="h-4 w-4" />
                            Shto Klient
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>Shto Klient të Ri</DialogTitle>
                            <DialogDescription>Plotësoni të dhënat e klientit</DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Emri i Plotë</Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    placeholder="p.sh. Filan Fisteku"
                                    required
                                    data-testid="customer-name"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone">Numri i Telefonit</Label>
                                <Input
                                    id="phone"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                    placeholder="+355 69 xxx xxxx"
                                    required
                                    data-testid="customer-phone"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="email">Email (opsionale)</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                                    placeholder="email@example.com"
                                    data-testid="customer-email"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="notes">Shënime (opsionale)</Label>
                                <Textarea
                                    id="notes"
                                    value={formData.notes}
                                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                                    placeholder="Shënime për klientin..."
                                    data-testid="customer-notes"
                                />
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                                    Anulo
                                </Button>
                                <Button type="submit" disabled={submitting} data-testid="submit-customer">
                                    {submitting ? 'Duke ruajtur...' : 'Ruaj'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Stats */}
            <Card className="bg-primary/5 border-primary/20">
                <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                            <Users className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                            <p className="text-3xl font-bold">{customers.length}</p>
                            <p className="text-sm text-muted-foreground">Klientë të regjistruar</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Search */}
            <Card>
                <CardContent className="p-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Kërko sipas emrit ose numrit..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9"
                            data-testid="search-customers"
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Table */}
            <Card>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="flex items-center justify-center h-48">
                            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : customers.length > 0 ? (
                        <Table data-testid="customers-table">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Klienti</TableHead>
                                    <TableHead>Kontakti</TableHead>
                                    <TableHead>Shënime</TableHead>
                                    <TableHead>Regjistruar</TableHead>
                                    <TableHead className="w-[50px]"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {customers.map((customer) => (
                                    <TableRow key={customer.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                                                    <span className="font-semibold text-primary">
                                                        {customer.name.charAt(0).toUpperCase()}
                                                    </span>
                                                </div>
                                                <p className="font-medium">{customer.name}</p>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2 text-sm">
                                                    <Phone className="h-3 w-3 text-muted-foreground" />
                                                    {customer.phone}
                                                </div>
                                                {customer.email && (
                                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                        <Mail className="h-3 w-3" />
                                                        {customer.email}
                                                    </div>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="max-w-[200px]">
                                            <p className="text-sm text-muted-foreground truncate">
                                                {customer.notes || '-'}
                                            </p>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground text-sm">
                                            {format(new Date(customer.created_at), 'dd MMM yyyy', { locale: sq })}
                                        </TableCell>
                                        <TableCell>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleDelete(customer.id)}
                                                className="text-muted-foreground hover:text-destructive"
                                                data-testid={`delete-customer-${customer.id}`}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
                            <Users className="h-12 w-12 mb-4 opacity-50" />
                            <p>Nuk ka klientë</p>
                            <Button 
                                variant="link" 
                                onClick={() => setIsDialogOpen(true)}
                                className="mt-2"
                            >
                                Shto klientin e parë
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
