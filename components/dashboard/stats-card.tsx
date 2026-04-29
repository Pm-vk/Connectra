import { Card, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { MotionDiv } from "../ui/motion-div";

export default function StatsCard({
  title,
  value,
  index = 0,
}: {
  title: string;
  value: number;
  index?: number;
}) {
  return (
    <MotionDiv
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <Card className="border shadow-sm bg-card hover:bg-muted/30 transition-all duration-300 group">
        <CardHeader className="p-3 sm:p-6">
          <CardDescription className="text-muted-foreground font-medium text-xs sm:text-sm group-hover:text-primary/70 transition-colors">
            {title}
          </CardDescription>
          <CardTitle className="text-2xl sm:text-4xl font-bold gradient-text">
            {value}
          </CardTitle>
        </CardHeader>
      </Card>
    </MotionDiv>
  );
}