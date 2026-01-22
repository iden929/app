import { NavLink, useLocation } from 'react-router-dom';
import { 
    LayoutDashboard, 
    Receipt, 
    Package, 
    Users, 
    Wrench, 
    BarChart3,
    LogOut,
    Smartphone,
    Menu,
    X,
    Settings,
    Shield
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/button';
import { useState } from 'react';
import { cn } from '../../lib/utils';

const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Paneli Kryesor' },
    { path: '/sales', icon: Receipt, label: 'Xhirot Ditore' },
    { path: '/inventory', icon: Package, label: 'Inventari' },
    { path: '/customers', icon: Users, label: 'Klientët' },
    { path: '/repairs', icon: Wrench, label: 'Riparimet' },
    { path: '/services', icon: Settings, label: 'Shërbimet' },
    { path: '/warranties', icon: Shield, label: 'Garancitë' },
    { path: '/reports', icon: BarChart3, label: 'Raportet' },
];

export const Sidebar = () => {
    const { logout, user } = useAuth();
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            {/* Mobile menu button */}
            <Button
                variant="ghost"
                size="icon"
                className="fixed top-4 left-4 z-50 lg:hidden"
                onClick={() => setIsOpen(!isOpen)}
                data-testid="mobile-menu-toggle"
            >
                {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>

            {/* Overlay for mobile */}
            {isOpen && (
                <div 
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside 
                className={cn(
                    "fixed left-0 top-0 h-full w-64 bg-card border-r border-border z-50 transition-transform duration-300",
                    "lg:translate-x-0",
                    isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
                )}
                data-testid="sidebar"
            >
                {/* Logo */}
                <div className="p-6 border-b border-border">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                            <Smartphone className="h-6 w-6 text-primary-foreground" />
                        </div>
                        <div>
                            <h1 className="font-bold text-lg tracking-tight">Servis Muça</h1>
                            <p className="text-xs text-muted-foreground">Celularë & Aksesore</p>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="p-4 space-y-2">
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                onClick={() => setIsOpen(false)}
                                className={cn(
                                    "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all",
                                    "hover:bg-accent/10",
                                    isActive 
                                        ? "bg-primary/15 text-primary border-r-2 border-primary" 
                                        : "text-muted-foreground hover:text-foreground"
                                )}
                                data-testid={`nav-${item.path.slice(1) || 'dashboard'}`}
                            >
                                <item.icon className="h-5 w-5" />
                                {item.label}
                            </NavLink>
                        );
                    })}
                </nav>

                {/* User section */}
                <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-border">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-secondary rounded-full flex items-center justify-center">
                                <span className="text-sm font-semibold uppercase">
                                    {user?.username?.charAt(0) || 'A'}
                                </span>
                            </div>
                            <div>
                                <p className="text-sm font-medium">{user?.username || 'Admin'}</p>
                                <p className="text-xs text-muted-foreground">Administrator</p>
                            </div>
                        </div>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={logout}
                            className="text-muted-foreground hover:text-destructive"
                            data-testid="logout-button"
                        >
                            <LogOut className="h-5 w-5" />
                        </Button>
                    </div>
                </div>
            </aside>
        </>
    );
};
