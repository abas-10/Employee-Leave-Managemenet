import Spinner from './Spinner';

export default function LoadingState({ message = 'Loading data…' }) {
  return (
    <div className="state-panel">
      <Spinner size="lg" />
      <p>{message}</p>
    </div>
  );
}
