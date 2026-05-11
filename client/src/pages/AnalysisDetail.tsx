import { useParams, Redirect } from "wouter";

export default function AnalysisDetail() {
  const params = useParams<{ id: string }>();
  return <Redirect to={`/dashboard/${params.id}`} />;
}
