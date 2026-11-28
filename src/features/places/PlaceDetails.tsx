import { Button } from '../../components/ui/Button';
import { ErrorMessage, Skeleton } from '../../components/ui/Feedback';
import { Sheet } from '../../components/ui/Sheet';
import { formatAddress, formatDate, formatOpeningHours } from '../../lib/format';
import { CATEGORY_LABELS, type Place } from '../../types/api';
import { AccessibilityReport } from './AccessibilityReport';
import { useCriteriaCatalog, usePlace } from './usePlaces';

interface PlaceDetailsProps {
  id: string;
  onClose: () => void;
}

function digits(value: string) {
  return value.replace(/\D/g, '');
}

function ContactLinks({ place }: { place: Place }) {
  const contact = place.contact ?? {};
  const phone = contact.phone || contact.sms || contact.whatsapp;
  const links: Array<{ label: string; href: string }> = [];
  if (phone) links.push({ label: 'Telefone', href: `tel:${digits(phone)}` });
  if (contact.whatsapp) {
    links.push({
      label: 'WhatsApp',
      href: `https://wa.me/${digits(contact.whatsapp)}`,
    });
  }
  if (contact.sms || phone) {
    links.push({ label: 'SMS', href: `sms:${digits(contact.sms ?? phone ?? '')}` });
  }
  if (contact.email) links.push({ label: 'E-mail', href: `mailto:${contact.email}` });
  if (contact.website) {
    links.push({
      label: 'Site',
      href: /^https?:\/\//.test(contact.website) ? contact.website : `https://${contact.website}`,
    });
  }
  if (!links.length) return <p className="text-muted">Contatos não informados.</p>;
  return (
    <div className="contact-links">
      {links.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target={link.href.startsWith('http') ? '_blank' : undefined}
          rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
        >
          {link.label}
        </a>
      ))}
    </div>
  );
}

/** Bottom sheet no mobile e painel lateral no desktop; rota compartilhável /local/:id. */
export function PlaceDetails({ id, onClose }: PlaceDetailsProps) {
  const { data, isPending, isError } = usePlace(id);
  const catalog = useCriteriaCatalog();

  if (isPending) {
    return (
      <div className="detail-panel" role="status" aria-live="polite">
        <div className="detail-panel-body">
          <Skeleton label="Carregando detalhes do local…" />
        </div>
      </div>
    );
  }

  if (isError || !data?.data) {
    return (
      <div className="detail-panel" role="alert">
        <div className="detail-panel-body">
          <ErrorMessage>
            Não foi possível carregar este local. Verifique sua conexão e tente novamente.
          </ErrorMessage>
          <Button className="mt-4" onClick={onClose}>
            Voltar ao mapa
          </Button>
        </div>
      </div>
    );
  }

  const place = data.data;
  return (
    <Sheet title={place.name} onClose={onClose}>
      <div>
        <p className="text-brand font-bold">{CATEGORY_LABELS[place.category]}</p>
        {place.description && <p className="mt-1">{place.description}</p>}
        <p className="mt-2 text-muted">{formatAddress(place.address)}</p>
        <p className="mt-1 text-sm text-muted">Atualizado em {formatDate(place.updatedAt)}</p>
      </div>

      <section className="detail-section" aria-labelledby="contact-title">
        <h3 id="contact-title">Contatos</h3>
        <ContactLinks place={place} />
      </section>

      <section className="detail-section" aria-labelledby="hours-title">
        <h3 id="hours-title">Horários</h3>
        <ul className="text-sm">
          {formatOpeningHours(place.openingHours).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <div className="detail-section">
        <AccessibilityReport place={place} catalog={catalog} />
      </div>
    </Sheet>
  );
}
