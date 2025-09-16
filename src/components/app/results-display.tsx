import type { SuggestionResult } from "@/lib/types";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Info, PlusCircle, BookText, Pill } from "lucide-react";
import { Separator } from "@/components/ui/separator";


interface ResultsDisplayProps {
  result: SuggestionResult;
  onUpdateRecord: () => void;
}

function ResultRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border-b py-2 text-sm last:border-b-0">
      <p className="font-medium text-muted-foreground">{label}</p>
      <p className="font-semibold text-right">{value}</p>
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <h3 className="font-semibold text-base">{title}</h3>
      </div>
      <div className="text-sm text-muted-foreground prose prose-sm max-w-none whitespace-pre-wrap">
        {children}
      </div>
    </div>
  )
}

export function ResultsDisplay({ result, onUpdateRecord }: ResultsDisplayProps) {
  const { originalQuery, suggestedCodes } = result;
  
  const mmsSuggestion = suggestedCodes.find(c => c.standard === 'ICD-11 MMS');
  const tm2Suggestion = suggestedCodes.find(c => c.standard === 'ICD-11 TM2');

  // We need at least one suggestion to show anything.
  const primarySuggestion = tm2Suggestion || mmsSuggestion;

  return (
    <div className="space-y-6">
       {primarySuggestion ? (
         <Card className="shadow-lg">
           <CardHeader>
             <CardTitle className="font-headline">ICD-11 & TM2 Mapping</CardTitle>
             <CardDescription>
               Mapping for patient '{originalQuery.patientId}'.
             </CardDescription>
           </CardHeader>
           <CardContent className="space-y-4">
            <div className="space-y-2">
              <ResultRow label="Patient ID" value={originalQuery.patientId} />
              <ResultRow label="Original Diagnosis" value={originalQuery.diagnosis} />
              {mmsSuggestion && (
                <>
                  <ResultRow label="ICD-11 MMS Code" value={mmsSuggestion.code} />
                  <ResultRow label="ICD-11 Name" value={mmsSuggestion.description} />
                </>
              )}
               {tm2Suggestion && (
                <>
                  <ResultRow label="TM2 Code" value={tm2Suggestion.code} />
                  <ResultRow label="TM2 Name" value={tm2Suggestion.description} />
                </>
              )}
            </div>
            
            <Separator />
            
            {(mmsSuggestion?.detailedDescription || tm2Suggestion?.detailedDescription) && (
              <>
                <Section title="Condition Description" icon={<BookText className="h-5 w-5 text-primary" />}>
                  <div>{mmsSuggestion?.detailedDescription || tm2Suggestion?.detailedDescription}</div>
                </Section>
                <Separator />
              </>
            )}

            {(primarySuggestion.prescription) && (
              <Section title="Suggested Prescription" icon={<Pill className="h-5 w-5 text-primary" />}>
                  <div>{primarySuggestion.prescription}</div>
              </Section>
            )}

           </CardContent>
           <CardFooter>
             <Button onClick={onUpdateRecord} className="w-full">
               <PlusCircle className="mr-2 h-4 w-4" />
               Update Record
             </Button>
           </CardFooter>
         </Card>
       ) : (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>No Suggestions Found</AlertTitle>
          <AlertDescription>
            The AI could not find any relevant ICD-11 codes for the provided diagnosis. Please try rephrasing the diagnosis or checking the system.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
