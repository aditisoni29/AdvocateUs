import { useParams } from 'react-router-dom';
import DocumentVersionControl from '../components/DocumentVersionControl';

export default function Version() {
  const { docId } = useParams();
  return <DocumentVersionControl docId={docId} />;
}
