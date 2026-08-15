import Card from "../ui/Card";

export default function ProgressCard({

    title,

    value

}) {

    return (

        <Card className="p-6 text-center">

            <h2 className="text-4xl font-black text-cyan-100">

                {value}

            </h2>

            <p className="text-gray-400 mt-2">

                {title}

            </p>

        </Card>

    );

}
