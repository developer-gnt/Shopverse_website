import React from 'react';
import { useNavigate } from 'react-router';
import { Container } from '../components/layout/Container';
import { PrimaryButton } from '../components/ui/Buttons';
import { Breadcrumbs } from '../components/ui/Controls';
import { SurfaceCard } from '../components/ui/SurfaceAndStates';

interface InfoPageProps {
  title: string;
  description: string;
}

export function InfoPage({ title, description }: InfoPageProps) {
  const navigate = useNavigate();

  return (
    <main className="py-8 sm:py-12">
      <Container size="narrow" className="space-y-6">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: title }]} />
        <SurfaceCard variant="surface" padding="lg" className="space-y-4">
          <h1 className="text-2xl sm:text-3xl font-bold text-sv-offwhite">{title}</h1>
          <p className="text-sm sm:text-base leading-relaxed text-sv-muted">{description}</p>
          <div className="pt-2">
            <PrimaryButton onClick={() => navigate('/shop')}>Continue Shopping</PrimaryButton>
          </div>
        </SurfaceCard>
      </Container>
    </main>
  );
}
