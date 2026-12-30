import Card from './Card'
import { useEffect, useState } from 'react';
import './css/ContentCard.css'
import { getProducts, type Product } from './products';

function ContentCard({type, name} : {type: string, name: string}) {
    return <ContentCardSection key={type} type={type} name={name} />;
}

function ContentCardSection({type, name} : {type: string, name: string}) {
    const [data, setData] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);


    useEffect(() => {
        let active = true;
        getProducts()
            .then(products => {
                if (active) setData(products.filter(product => product.product_type === type));
            })
            .catch(error => {
                if (!active) return;
                console.error('Error fetching data:', error);
                setData([]);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => { active = false; };
    }, [type]);

  return (
    <>
    <p className="content-card-title">{name}</p>
    <div className="content-card-container" aria-busy={loading}>
      {loading ? (
        <>
          <span className="loading-status" role="status">Cargando {name}...</span>
          {Array.from({ length: 4 }, (_, index) => (
            <div className="card card-skeleton" aria-hidden="true" key={index}>
              <div className="skeleton-shape skeleton-image" />
              <div className="skeleton-text">
                <div className="skeleton-shape skeleton-line" />
                <div className="skeleton-shape skeleton-line skeleton-line-short" />
              </div>
              <div className="skeleton-shape skeleton-price" />
            </div>
          ))}
        </>
      ) : data.map((item: Product) => (
        <Card key={item.id} data={item}/>
      ))}
    </div>
    </>
  );
}

export default ContentCard;