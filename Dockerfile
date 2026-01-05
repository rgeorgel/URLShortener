FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /app

COPY backend/*.csproj ./backend/
RUN dotnet restore ./backend/UrlShortener.csproj

COPY backend/ ./backend/
RUN dotnet publish ./backend/UrlShortener.csproj -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app

COPY --from=build /app/publish .

COPY frontend/ ./wwwroot/

EXPOSE 8080

ENV ASPNETCORE_URLS=http://+:8080

ENTRYPOINT ["dotnet", "UrlShortener.dll"]
