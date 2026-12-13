import { useState } from 'react';

export function ErrorTrigger() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Simulated render crash');
  }

  return (
    <section>
      <h2>Error Boundary Demo</h2>
      <p>Use this control to test how the application handles render errors.</p>
      <button type="button" onClick={() => setShouldThrow(true)}>
        Simulate error
      </button>
    </section>
  );
}
