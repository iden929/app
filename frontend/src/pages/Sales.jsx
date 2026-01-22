import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { 
    Select, 
    SelectContent, 
    SelectItem, 
    SelectTrigger, 
    SelectValue 
} from '../components/ui/select';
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
import { Badge } from '../components/ui/badge';
import { Calendar } from '../components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../components/ui/popover';
import { salesApi } from '../lib/api';
import { Plus, Trash2, CalendarIcon, Receipt, Search } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { sq } from 'date-fns/locale';
import { cn } from '../lib/utils';

const categoryLabels = {
    riparim: 'Riparim',
    aksesor: 'Aksesor',
    pajisje_re: 'Pajisje e Re'
};

const categoryColors = {
    riparim: 'bg-blue-500/20 text-blue-500',
    aksesor: 'bg-green-500/20 text-green-500',
    pajisje_re: 'bg-purple-500/20 text-purple-500'
};

export default function Sales() {
    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [formData, setFormData] = useState({
        description: '',
        category: '',
        amount: '',
        notes: ''
    });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        loadSales();
    }, [selectedDate, categoryFilter]);

    const loadSales = async () => {
        try {
            const params = {};
            if (selectedDate) {
                params.date = format(selectedDate, 'yyyy-MM-dd');
            }
            if (categoryFilter && categoryFilter !== 'all') {
                params.category = categoryFilter;
            }
            const response = await salesApi.getAll(params);
            setSales(response.data);
        } catch (error) {
            toast.error('Gabim në ngarkim', {
                description: 'Nuk u arrit të ngarkoheshin shitjet'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            await salesApi.create({
                ...formData,
                amount: parseFloat(formData.amount)
            });
            toast.success('Sukses!', {
                description: 'Shitja u shtua me sukses'
            });
            setIsDialogOpen(false);
            setFormData({ description: '', category: '', amount: '', notes: '' });
            loadSales();
        } catch (error) {
            toast.error('Gabim', {
                description: 'Nuk u arrit të shtohej shitja'
            });
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('A jeni të sigurt që dëshironi të fshini këtë shitje?')) return;

        try {
            await salesApi.delete(id);
            toast.success('U fshi!', {
                description: 'Shitja u fshi me sukses'
            });
            loadSales();
        } catch (error) {
            toast.error('Gabim', {
                description: 'Nuk u arrit të fshihej shitja'
            });
        }
    };

    const filteredSales = sales.filter(sale => 
        sale.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sale.notes?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalAmount = filteredSales.reduce((sum, sale) => sum + sale.amount, 0);

    return (
        <div className="space-y-6" data-testid="sales-page">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-bold tracking-tight">Xhirot Ditore</h1>
                    <p className="text-muted-foreground">
                        Menaxhoni shitjet dhe xhirot e ditës
                    </p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="gap-2" data-testid="add-sale-button">
                            <Plus className="h-4 w-4" />
                            Shto Shitje
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>Shto Shitje të Re</DialogTitle>
                            <DialogDescription>
                                Plotësoni të dhënat e shitjes së re
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="description">Përshkrimi</Label>
                                <Input
                                    id="description"
                                    value={formData.description}
                                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                                    placeholder="p.sh. Riparim ekrani iPhone 12"
                                    required
                                    data-testid="sale-description"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="category">Kategoria</Label>
                                <Select 
                                    value={formData.category}
                                    onValueChange={(value) => setFormData({...formData, category: value})}
                                    required
                                >
                                    <SelectTrigger data-testid="sale-category">
                                        <SelectValue placeholder="Zgjidhni kategorinë" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="riparim">Riparim</SelectItem>
                                        <SelectItem value="aksesor">Aksesor</SelectItem>
                                        <SelectItem value="pajisje_re">Pajisje e Re</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="amount">Çmimi (€)</Label>
                                <Input
                                    id="amount"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={formData.amount}
                                    onChange={(e) => setFormData({...formData, amount: e.target.value})}
                                    placeholder="0.00"
                                    required
                                    data-testid="sale-amount"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="notes">Shënime (opsionale)</Label>
                                <Textarea
                                    id="notes"
                                    value={formData.notes}
                                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                                    placeholder="Shënime shtesë..."
                                    data-testid="sale-notes"
                                />
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                                    Anulo
                                </Button>
                                <Button type="submit" disabled={submitting} data-testid="submit-sale">
                                    {submitting ? 'Duke ruajtur...' : 'Ruaj'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Kërko shitje..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-9"
                                data-testid="search-sales"
                            />
                        </div>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    className={cn(
                                        "w-full md:w-[200px] justify-start text-left font-normal",
                                        !selectedDate && "text-muted-foreground"
                                    )}
                                    data-testid="date-filter"
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {selectedDate ? format(selectedDate, 'PPP', { locale: sq }) : 'Zgjidhni datën'}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                    mode="single"
                                    selected={selectedDate}
                                    onSelect={setSelectedDate}
                                    initialFocus
                                />
                                {selectedDate && (
                                    <div className="p-2 border-t">
                                        <Button 
                                            variant="ghost" 
                                            className="w-full"
                                            onClick={() => setSelectedDate(null)}
                                        >
                                            Pastro filtrin
                                        </Button>
                                    </div>
                                )}
                            </PopoverContent>
                        </Popover>
                        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                            <SelectTrigger className="w-full md:w-[180px]" data-testid="category-filter">
                                <SelectValue placeholder="Kategoria" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Të gjitha</SelectItem>
                                <SelectItem value="riparim">Riparime</SelectItem>
                                <SelectItem value="aksesor">Aksesore</SelectItem>
                                <SelectItem value="pajisje_re">Pajisje të Reja</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Summary Card */}
            <Card className="bg-primary/5 border-primary/20">
                <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                                <Receipt className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    {filteredSales.length} shitje{filteredSales.length !== 1 ? '' : ''}
                                </p>
                                <p className="text-2xl font-bold">€{totalAmount.toFixed(2)}</p>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Sales Table */}
            <Card>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="flex items-center justify-center h-48">
                            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : filteredSales.length > 0 ? (
                        <Table data-testid="sales-table">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Përshkrimi</TableHead>
                                    <TableHead>Kategoria</TableHead>
                                    <TableHead>Data</TableHead>
                                    <TableHead className="text-right">Çmimi</TableHead>
                                    <TableHead className="w-[50px]"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredSales.map((sale) => (
                                    <TableRow key={sale.id}>
                                        <TableCell>
                                            <div>
                                                <p className="font-medium">{sale.description}</p>
                                                {sale.notes && (
                                                    <p className="text-sm text-muted-foreground">{sale.notes}</p>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge className={categoryColors[sale.category]}>
                                                {categoryLabels[sale.category] || sale.category}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {sale.date}
                                        </TableCell>
                                        <TableCell className="text-right font-semibold">
                                            €{sale.amount.toFixed(2)}
                                        </TableCell>
                                        <TableCell>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleDelete(sale.id)}
                                                className="text-muted-foreground hover:text-destructive"
                                                data-testid={`delete-sale-${sale.id}`}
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
                            <Receipt className="h-12 w-12 mb-4 opacity-50" />
                            <p>Nuk ka shitje për këtë datë</p>
                            <Button 
                                variant="link" 
                                onClick={() => setIsDialogOpen(true)}
                                className="mt-2"
                            >
                                Shto shitjen e parë
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
