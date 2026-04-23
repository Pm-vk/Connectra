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
      <Card className="glass-card hover:bg-white/5 transition-all duration-300 border-white/10 group">
        <CardHeader>
          <CardDescription className="text-muted-foreground/70 font-medium group-hover:text-primary/70 transition-colors">
            {title}
          </CardDescription>
          <CardTitle className="text-4xl font-bold gradient-text">
            {value}
          </CardTitle>
        </CardHeader>
      </Card>
    </MotionDiv>
  );
}