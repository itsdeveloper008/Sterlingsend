import { requireOnboarding } from "@/actions/auth.actions";
import { SavedServicesPage } from "@/features/saved-services/components/saved-services-page";
import { savedServiceService } from "@/services/saved-service.service";

export const metadata = { title: "Saved services" };

export default async function SavedServicesRoutePage() {
  const { business } = await requireOnboarding();
  const services = await savedServiceService.listByBusiness(business.id);

  return (
    <SavedServicesPage
      initialServices={services.map((service) => ({
        id: service.id,
        name: service.name,
        description: service.description ?? "",
        unitPrice: service.unitPrice,
        vatRate: service.vatRate,
      }))}
      currency={business.currency}
    />
  );
}
