// Katılımcı tablosu: her satırda check-in butonu veya check-in saati bulunur.
import { cancelRegistrationAction, checkInAction } from "@/app/actions";
import { formatTime } from "@/lib/format";
import type { Registration } from "@/lib/types";

export function AttendeeList({
  registrations,
}: {
  registrations: Registration[];
}) {
  if (registrations.length === 0) {
    return <p className="empty-state">Henüz kayıtlı katılımcı yok.</p>;
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Ad soyad</th>
            <th>E-posta</th>
            <th>Check-in</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {registrations.map((registration) => (
            <tr key={registration.id}>
              <td>{registration.fullName}</td>
              <td>{registration.email}</td>
              <td>
                <CheckInCell registration={registration} />
              </td>
              <td>
                <CancelCell registration={registration} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CheckInCell({ registration }: { registration: Registration }) {
  const { id, eventId, checkedInAt } = registration;
  if (checkedInAt)
    return (
      <span className="badge badge-success">{formatTime(checkedInAt)}</span>
    );

  return (
    <form action={checkInAction.bind(null, eventId, id)}>
      <button className="button button-secondary">Check-in yap</button>
    </form>
  );
}

// Check-in yapılmış kayıt iptal edilemediği için buton yalnızca açık kayıtlarda görünür.
function CancelCell({ registration }: { registration: Registration }) {
  const { id, eventId, checkedInAt } = registration;
  if (checkedInAt) return null;

  return (
    <form action={cancelRegistrationAction.bind(null, eventId, id)}>
      <button className="button button-danger">İptal et</button>
    </form>
  );
}
