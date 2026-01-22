import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Smartphone, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function Login() {
    const { login, isAuthenticated, loading } = useAuth();
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        try {
            await login(username, password);
            toast.success('Mirësevini!', {
                description: 'Kyçja u krye me sukses',
            });
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.detail || 'Kredencialet e gabuara');
            toast.error('Gabim', {
                description: 'Kredencialet e gabuara',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left side - Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
                <div className="w-full max-w-md space-y-8">
                    {/* Logo */}
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
                            <Smartphone className="h-7 w-7 text-primary-foreground" />
                        </div>
                        <div>
                            <h1 className="font-bold text-2xl tracking-tight">Servis Muça</h1>
                            <p className="text-sm text-muted-foreground">Celularë & Aksesore</p>
                        </div>
                    </div>

                    <Card className="border-border bg-card/50 backdrop-blur">
                        <CardHeader className="space-y-1">
                            <CardTitle className="text-2xl font-bold">Mirësevini</CardTitle>
                            <CardDescription>
                                Futuni kredencialet për të hyrë në sistem
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                {error && (
                                    <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
                                        <AlertCircle className="h-4 w-4" />
                                        {error}
                                    </div>
                                )}
                                
                                <div className="space-y-2">
                                    <Label htmlFor="username">Përdoruesi</Label>
                                    <Input
                                        id="username"
                                        type="text"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        placeholder="Shkruani përdoruesin"
                                        required
                                        className="h-11"
                                        data-testid="login-username"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="password">Fjalëkalimi</Label>
                                    <div className="relative">
                                        <Input
                                            id="password"
                                            type={showPassword ? 'text' : 'password'}
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="Shkruani fjalëkalimin"
                                            required
                                            className="h-11 pr-10"
                                            data-testid="login-password"
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="absolute right-0 top-0 h-11 w-11"
                                            onClick={() => setShowPassword(!showPassword)}
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-4 w-4 text-muted-foreground" />
                                            ) : (
                                                <Eye className="h-4 w-4 text-muted-foreground" />
                                            )}
                                        </Button>
                                    </div>
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full h-11 font-semibold"
                                    disabled={isSubmitting}
                                    data-testid="login-submit"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2" />
                                            Duke u kyçur...
                                        </>
                                    ) : (
                                        'Kyçu'
                                    )}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    <p className="text-center text-sm text-muted-foreground">
                        © 2024 Servis Celularesh Muça. Të gjitha të drejtat e rezervuara.
                    </p>
                </div>
            </div>

            {/* Right side - Image */}
            <div className="hidden lg:block lg:w-1/2 relative">
                <div 
                    className="absolute inset-0 bg-cover bg-center"
                    style={{
                        backgroundImage: "url('https://images.unsplash.com/photo-1639776739297-f7e1f21526f4?crop=entropy&cs=srgb&fm=jpg&q=85')"
                    }}
                />
                <div className="absolute inset-0 bg-gradient-to-br from-slate-900/90 to-slate-800/85" />
                <div className="absolute inset-0 flex items-center justify-center p-12">
                    <div className="text-center space-y-6">
                        <div className="w-20 h-20 bg-primary/20 backdrop-blur rounded-2xl flex items-center justify-center mx-auto">
                            <Smartphone className="h-10 w-10 text-primary" />
                        </div>
                        <h2 className="text-3xl font-bold tracking-tight">
                            Menaxhoni biznesin tuaj
                        </h2>
                        <p className="text-muted-foreground max-w-md">
                            Sistemi i plotë për menaxhimin e servisit të celularëve, inventarit, 
                            klientëve dhe raporteve financiare.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
