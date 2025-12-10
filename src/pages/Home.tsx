import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { categories } from '@/data/initialProducts';
import { useShop } from '@/context/ShopContext';
import ProductCard from '@/components/ProductCard';
import { ArrowRight, Zap } from 'lucide-react';
import heroBanner from '@/assets/hero-banner.jpg';

const Home = () => {
  const { products } = useShop();
  const trendingProducts = products.slice(0, 4);

  /* --- Brands data (added) --- */
  const brands = [
    { name: 'Apple', img: 'https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg' },
    { name: 'Samsung', img: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b7/Samsung_Black_icon.svg/1920px-Samsung_Black_icon.svg.png' },
    { name: 'Nike', img: 'https://upload.wikimedia.org/wikipedia/commons/a/a6/Logo_NIKE.svg' },
    { name: 'Adidas', img: 'https://upload.wikimedia.org/wikipedia/commons/2/20/Adidas_Logo.svg' },
    { name: 'Sony', img: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Sony_logo.svg/1920px-Sony_logo.svg.png' },
    { name: 'Puma', img: 'https://upload.wikimedia.org/wikipedia/en/thumb/d/da/Puma_complete_logo.svg/1280px-Puma_complete_logo.svg.png' },
    { name: 'Gucci', img: 'https://upload.wikimedia.org/wikipedia/commons/9/9b/Gucci_logo.png' },
    { name: 'H&M', img: 'https://upload.wikimedia.org/wikipedia/commons/5/53/H%26M-Logo.svg' },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[600px] bg-gradient-hero overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroBanner}
            alt="Shopping"
            className="w-full h-full object-cover opacity-20"
          />
        </div>
        <div className="relative container mx-auto px-4 h-full flex items-center">
          <div className="max-w-2xl text-primary-foreground animate-fade-in">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              Shop Smart. Live Stylish.
            </h1>
            <p className="text-xl mb-8 opacity-90">
              Discover premium products at unbeatable prices. Your one-stop destination for everything you love.
            </p>
            <Link to="/products">
              <Button size="lg" variant="secondary" className="group">
                Shop Now
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">
          Featured Categories
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
          {categories.map((category, index) => (
            <Link
              key={category.name}
              to={`/products?category=${category.name}`}
              className="animate-scale-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="bg-gradient-card rounded-xl p-8 text-center hover:shadow-hover transition-all duration-300 cursor-pointer group">
                <div className="text-5xl mb-3 group-hover:scale-110 transition-transform">
                  {category.icon}
                </div>
                <h3 className="font-semibold">{category.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Brands Section (NEW) */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold">Shop by Brand</h2>
          <Link
            to="/products"
            className="text-sm inline-flex items-center gap-1 font-medium opacity-90 hover:opacity-100"
          >
            View all
            <ArrowRight className="ml-1 w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4 items-center">
          {brands.map((b) => (
            <Link
              key={b.name}
              to={`/products?brand=${encodeURIComponent(b.name)}`}
              className="flex flex-col items-center gap-2 p-3 bg-white/60 dark:bg-slate-800/60 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-150"
            >
              <div className="w-24 h-12 flex items-center justify-center">
                <img
                  src={b.img}
                  alt={b.name}
                  loading="lazy"
                  style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                  className="block"
                />
              </div>
              <span className="text-sm font-medium text-center truncate w-full">{b.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending Products */}
      <section className="container mx-auto px-4 py-16 bg-secondary/30">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-3xl font-bold mb-2">Trending Products</h2>
            <p className="text-muted-foreground">Most popular items this week</p>
          </div>
          <Link to="/products">
            <Button variant="outline">
              View All
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {trendingProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Discount Banner */}
      <section className="container mx-auto px-4 py-16">
        <div className="bg-gradient-hero rounded-2xl p-12 text-center text-primary-foreground shadow-premium">
          <Zap className="w-16 h-16 mx-auto mb-4 animate-pulse" />
          <h2 className="text-4xl font-bold mb-4">🔥 50% Off on Fitness Gear!</h2>
          <p className="text-xl mb-6 opacity-90">
            Limited time offer. Get fit for less!
          </p>
          <Link to="/products?category=Fitness">
            <Button size="lg" variant="secondary">
              Shop Fitness
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
