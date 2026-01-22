import { useState, useEffect } from 'react';
import { Card, CardContent } from '../components/ui/card';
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
import { inventoryApi } from '../lib/api';
import { Plus, Trash2, Edit, Package, Search, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

const categoryLabels = {
    ekrane: 'Ekrane',
    bateri: 'Bateri',
    karikues: 'Karikues',
    kufje: 'Kufje',
    mbrojtese: 'Mbrojtëse',
    aksesore: 'Aksesore të tjera',
    telefona: 'Telefona'
};

export default function Inventory() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [showLowStock, setShowLowStock] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        category: '',
        quantity: '',
        buy_price: '',
        sell_price: '',
        description: ''
    });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        loadItems();
    }, [categoryFilter, showLowStock]);

    const loadItems = async () => {
        try {
            const params = {};
            if (categoryFilter && categoryFilter !== 'all') {
                params.category = categoryFilter;
            }
            if (showLowStock) {
                params.low_stock = true;
            }
            const response = await inventoryApi.getAll(params);
            setItems(response.data);
        } catch (error) {
            toast.error('Gabim në ngarkim');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const data = {
                ...formData,
                quantity: parseInt(formData.quantity),
                buy_price: parseFloat(formData.buy_price),
                sell_price: parseFloat(formData.sell_price)
            };

            if (editingItem) {
                await inventoryApi.update(editingItem.id, data);
                toast.success('U përditësua!');
            } else {
                await inventoryApi.create(data);
                toast.success('U shtua!');
            }
            
            setIsDialogOpen(false);
            setEditingItem(null);
            setFormData({ name: '', category: '', quantity: '', buy_price: '', sell_price: '', description: '' });
            loadItems();
        } catch (error) {
            toast.error('Gabim');
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (item) => {
        setEditingItem(item);
        setFormData({
            name: item.name,
            category: item.category,
            quantity: item.quantity.toString(),
            buy_price: item.buy_price.toString(),
            sell_price: item.sell_price.toString(),
            description: item.description || ''
        });
        setIsDialogOpen(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('A jeni të sigurt?')) return;
        try {
            await inventoryApi.delete(id);
            toast.success('U fshi!');
            loadItems();
        } catch (error) {
            toast.error('Gabim');
        }
    };

    const filteredItems = items.filter(item => 
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const lowStockCount = items.filter(i => i.quantity < 5).length;
    const totalValue = items.reduce((sum, item) => sum + (item.quantity * item.sell_price), 0);

    return (
        <div className="space-y-6" data-testid="inventory-page">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-bold tracking-tight">Inventari</h1>
                    <p className="text-muted-foreground">Menaxhoni produktet dhe stokun</p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={(open) => {
                    setIsDialogOpen(open);
                    if (!open) {
                        setEditingItem(null);
                        setFormData({ name: '', category: '', quantity: '', buy_price: '', sell_price: '', description: '' });
                    }
                }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2" data-testid="add-item-button">
                            <Plus className="h-4 w-4" />
                            Shto Produkt
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                            <DialogTitle>{editingItem ? 'Përditëso Produktin' : 'Shto Produkt të Ri'}</DialogTitle>
                            <DialogDescription>Plotësoni të dhënat e produktit</DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2 space-y-2">
                                    <Label htmlFor="name">Emri</Label>
                                    <Input
                                        id="name"
                                        value={formData.name}
                                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                                        placeholder="p.sh. Ekran iPhone 12"
                                        required
                                        data-testid="item-name"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Kategoria</Label>
                                    <Select 
                                        value={formData.category}
                                        onValueChange={(value) => setFormData({...formData, category: value})}
                                        required
                                    >
                                        <SelectTrigger data-testid="item-category">
                                            <SelectValue placeholder="Zgjidhni" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="ekrane">Ekrane</SelectItem>
                                            <SelectItem value="bateri">Bateri</SelectItem>
                                            <SelectItem value="karikues">Karikues</SelectItem>
                                            <SelectItem value="kufje">Kufje</SelectItem>
                                            <SelectItem value="mbrojtese">Mbrojtëse</SelectItem>
                                            <SelectItem value="aksesore">Aksesore të tjera</SelectItem>
                                            <SelectItem value="telefona">Telefona</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="quantity">Sasia</Label>
                                    <Input
                                        id="quantity"
                                        type="number"
                                        min="0"
                                        value={formData.quantity}
                                        onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                                        required
                                        data-testid="item-quantity"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="buy_price">Çmimi Blerjes (€)</Label>
                                    <Input
                                        id="buy_price"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={formData.buy_price}
                                        onChange={(e) => setFormData({...formData, buy_price: e.target.value})}
                                        required
                                        data-testid="item-buy-price"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="sell_price">Çmimi Shitjes (€)</Label>
                                    <Input
                                        id="sell_price"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={formData.sell_price}
                                        onChange={(e) => setFormData({...formData, sell_price: e.target.value})}
                                        required
                                        data-testid="item-sell-price"
                                    />
                                </div>
                                <div className="col-span-2 space-y-2">
                                    <Label htmlFor="description">Përshkrimi (opsionale)</Label>
                                    <Textarea
                                        id="description"
                                        value={formData.description}
                                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                                        placeholder="Detaje shtesë..."
                                        data-testid="item-description"
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                                    Anulo
                                </Button>
                                <Button type="submit" disabled={submitting} data-testid="submit-item">
                                    {submitting ? 'Duke ruajtur...' : (editingItem ? 'Përditëso' : 'Ruaj')}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardContent className="p-4 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Package className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">{items.length}</p>
                            <p className="text-sm text-muted-foreground">Produkte totale</p>
                        </div>
                    </CardContent>
                </Card>
                <Card className={lowStockCount > 0 ? 'border-yellow-500/50' : ''}>
                    <CardContent className="p-4 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                            <AlertTriangle className="h-5 w-5 text-yellow-500" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">{lowStockCount}</p>
                            <p className="text-sm text-muted-foreground">Stok i ulët</p>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                            <Package className="h-5 w-5 text-green-500" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">€{totalValue.toFixed(2)}</p>
                            <p className="text-sm text-muted-foreground">Vlera totale</p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Kërko produkte..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-9"
                                data-testid="search-inventory"
                            />
                        </div>
                        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                            <SelectTrigger className="w-full md:w-[180px]">
                                <SelectValue placeholder="Kategoria" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Të gjitha</SelectItem>
                                <SelectItem value="ekrane">Ekrane</SelectItem>
                                <SelectItem value="bateri">Bateri</SelectItem>
                                <SelectItem value="karikues">Karikues</SelectItem>
                                <SelectItem value="kufje">Kufje</SelectItem>
                                <SelectItem value="mbrojtese">Mbrojtëse</SelectItem>
                                <SelectItem value="aksesore">Aksesore</SelectItem>
                                <SelectItem value="telefona">Telefona</SelectItem>
                            </SelectContent>
                        </Select>
                        <Button 
                            variant={showLowStock ? "default" : "outline"}
                            onClick={() => setShowLowStock(!showLowStock)}
                            className="gap-2"
                        >
                            <AlertTriangle className="h-4 w-4" />
                            Stok i Ulët
                        </Button>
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
                    ) : filteredItems.length > 0 ? (
                        <Table data-testid="inventory-table">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Produkti</TableHead>
                                    <TableHead>Kategoria</TableHead>
                                    <TableHead className="text-center">Sasia</TableHead>
                                    <TableHead className="text-right">Blerje</TableHead>
                                    <TableHead className="text-right">Shitje</TableHead>
                                    <TableHead className="text-right">Fitimi</TableHead>
                                    <TableHead className="w-[100px]"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredItems.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell>
                                            <div>
                                                <p className="font-medium">{item.name}</p>
                                                {item.description && (
                                                    <p className="text-sm text-muted-foreground truncate max-w-[200px]">
                                                        {item.description}
                                                    </p>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="secondary">
                                                {categoryLabels[item.category] || item.category}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <Badge 
                                                variant={item.quantity < 5 ? "destructive" : "default"}
                                                className={item.quantity < 5 ? '' : 'bg-green-500/20 text-green-500'}
                                            >
                                                {item.quantity}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">€{item.buy_price.toFixed(2)}</TableCell>
                                        <TableCell className="text-right">€{item.sell_price.toFixed(2)}</TableCell>
                                        <TableCell className="text-right font-semibold text-green-500">
                                            €{(item.sell_price - item.buy_price).toFixed(2)}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleEdit(item)}
                                                    data-testid={`edit-item-${item.id}`}
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleDelete(item.id)}
                                                    className="text-muted-foreground hover:text-destructive"
                                                    data-testid={`delete-item-${item.id}`}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
                            <Package className="h-12 w-12 mb-4 opacity-50" />
                            <p>Nuk ka produkte</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
